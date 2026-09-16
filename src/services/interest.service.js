const Interest = require('../models/Interest');
const Match = require('../models/Match');
const User = require('../models/User');
const Profile = require('../models/Profile');
const ApiError = require('../utils/ApiError');
const notificationService = require('./notification.service');

// Interest/Match documents me sirf fromUser/toUser/userA/userB (User refs)
// hote hain, koi profile ref nahi. Interests/Matches pages ko photo,
// occupation, city, aur navigate karne ke liye profile._id chahiye - isliye
// yahan matching Profile docs ek saath fetch karke attach karte hain.
async function attachProfiles(items, userField) {
  const userIds = items.map((item) => item[userField]?._id).filter(Boolean);

  const profiles = await Profile.find({ user: { $in: userIds } }).select(
    'user photos occupation city height religion'
  );
  const profileMap = new Map(profiles.map((p) => [p.user.toString(), p]));

  return items.map((item) => ({
    ...item,
    user: item[userField],
    profile: item[userField]?._id ? profileMap.get(item[userField]._id.toString()) || null : null
  }));
}

// SEND INTEREST
// SEND INTEREST
async function sendInterest(fromUserId, toUserId) {
  if (fromUserId.toString() === toUserId.toString()) {
    throw new ApiError(400, 'You cannot send an interest to yourself.', 'INVALID_TARGET');
  }

  // Apni profile banaye bina koi interest nahi bhej sakta
  const senderProfile = await Profile.findOne({ user: fromUserId });
  if (!senderProfile) {
    throw new ApiError(403, 'Please complete your profile before sending an interest.', 'PROFILE_INCOMPLETE');
  }

  const existing = await Interest.findOne({ fromUser: fromUserId, toUser: toUserId });
  if (existing) {
    throw new ApiError(409, 'You have already sent an interest to this profile.', 'INTEREST_ALREADY_SENT');
  }

  const interest = await Interest.create({ fromUser: fromUserId, toUser: toUserId });

  const senderUser = await User.findById(fromUserId).select('name');
  await notificationService.createNotification({
    recipient: toUserId,
    sender: fromUserId,
    type: 'interest_received',
    message: `${senderUser.name} has shown interest in your profile.`,
    relatedInterest: interest._id
  });

  return interest;
}
// SENT INTERESTS DEKHNA
async function getSentInterests(userId) {
  const interests = await Interest.find({ fromUser: userId })
    .populate('toUser', 'name gender dob')
    .sort({ createdAt: -1 })
    .lean();

  return attachProfiles(interests, 'toUser');
}

// RECEIVED INTERESTS DEKHNA
async function getReceivedInterests(userId) {
  const interests = await Interest.find({ toUser: userId })
    .populate('fromUser', 'name gender dob')
    .sort({ createdAt: -1 })
    .lean();

  return attachProfiles(interests, 'fromUser');
}

function getOrderedPair(userId1, userId2) {
  const id1 = userId1.toString();
  const id2 = userId2.toString();
  return id1 < id2 ? [id1, id2] : [id2, id1];
}

// INTEREST ACCEPT KARNA (+ MATCH BANANA)
async function acceptInterest(interestId, currentUserId) {
  const interest = await Interest.findById(interestId);

  if (!interest) {
    throw new ApiError(404, 'Interest not found.', 'INTEREST_NOT_FOUND');
  }

  if (interest.toUser.toString() !== currentUserId.toString()) {
    throw new ApiError(403, 'This interest was not sent to you.', 'FORBIDDEN');
  }

  if (interest.status !== 'pending') {
    throw new ApiError(400, `This interest is already ${interest.status}.`, 'INVALID_STATUS');
  }

  interest.status = 'accepted';
  await interest.save();

  const [userA, userB] = getOrderedPair(interest.fromUser, interest.toUser);

  const existingMatch = await Match.findOne({ userA, userB });
  if (!existingMatch) {
    await Match.create({ userA, userB });
  }

  const accepterUser = await User.findById(currentUserId).select('name');
  await notificationService.createNotification({
    recipient: interest.fromUser,
    sender: currentUserId,
    type: 'match',
    message: `${accepterUser.name} accepted your interest. It's a match!`,
    relatedInterest: interest._id
  });

  return interest;
}

// INTEREST DECLINE KARNA
async function declineInterest(interestId, currentUserId) {
  const interest = await Interest.findById(interestId);

  if (!interest) {
    throw new ApiError(404, 'Interest not found.', 'INTEREST_NOT_FOUND');
  }

  if (interest.toUser.toString() !== currentUserId.toString()) {
    throw new ApiError(403, 'This interest was not sent to you.', 'FORBIDDEN');
  }

  if (interest.status !== 'pending') {
    throw new ApiError(400, `This interest is already ${interest.status}.`, 'INVALID_STATUS');
  }

  interest.status = 'declined';
  await interest.save();

  await notificationService.createNotification({
    recipient: interest.fromUser,
    sender: currentUserId,
    type: 'interest_declined',
    message: `Your interest was declined.`,
    relatedInterest: interest._id
  });

  return interest;
}

// MATCHES PAGE - jinke saath match ho chuka hai
async function getMatches(userId) {
  const matches = await Match.find({
    $or: [{ userA: userId }, { userB: userId }]
  })
    .sort({ matchedAt: -1 })
    .populate('userA', 'name gender dob')
    .populate('userB', 'name gender dob')
    .lean();

  const withUser = matches.map((match) => ({
    _id: match._id,
    matchedAt: match.matchedAt,
    user: match.userA._id.toString() === userId.toString() ? match.userB : match.userA
  }));

  return attachProfiles(withUser, 'user');
}

// PUBLIC PROFILE PE CONNECT BUTTON KA STATE (Connect / Requested / Respond / Matched)
async function getConnectionStatus(currentUserId, otherUserId) {
  if (currentUserId.toString() === otherUserId.toString()) {
    return { status: 'self' };
  }

  const match = await Match.findOne({
    $or: [
      { userA: currentUserId, userB: otherUserId },
      { userA: otherUserId, userB: currentUserId }
    ]
  });
  if (match) {
    return { status: 'matched' };
  }

  const [sent, received] = await Promise.all([
    Interest.findOne({ fromUser: currentUserId, toUser: otherUserId }),
    Interest.findOne({ fromUser: otherUserId, toUser: currentUserId })
  ]);

  if (received?.status === 'pending') {
    return { status: 'received_pending', interestId: received._id };
  }
  if (sent?.status === 'pending') {
    return { status: 'sent_pending', interestId: sent._id };
  }

  return { status: 'none' };
}

module.exports = {
  sendInterest,
  getSentInterests,
  getReceivedInterests,
  acceptInterest,
  declineInterest,
  getMatches,
  getConnectionStatus
};
const Profile = require('../models/Profile');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const membershipService = require('./membership.service');

// GET - view your own profile
async function getMyProfile(userId) {
  const profile = await Profile.findOne({ user: userId });
  if (!profile) {
    throw new ApiError(404, 'Profile has not been created yet.', 'PROFILE_NOT_FOUND');
  }
  return profile;
}

// CREATE or UPDATE - both handled by this one function
async function upsertMyProfile(userId, payload) {
  const profile = await Profile.findOneAndUpdate(
    { user: userId },
    { $set: payload, user: userId },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );
  return profile;
}

// THE USER REQUESTS VERIFICATION THEMSELVES
async function requestVerification(userId) {
  const profile = await Profile.findOne({ user: userId });
  if (!profile) {
    throw new ApiError(404, 'Profile not found.', 'PROFILE_NOT_FOUND');
  }

  if (profile.verification.status === 'verified') {
    throw new ApiError(400, 'Profile is already verified.', 'ALREADY_VERIFIED');
  }

  profile.verification.status = 'pending';
  await profile.save();
  return profile;
}

// Home page's "Browse Profiles" grid - lists all active profiles,
// excluding yourself and suspended/deleted users. If the logged-in user's
// gender is known, it automatically shows the opposite gender (like in search).
async function browseProfiles(currentUserId, currentUserGender) {
  const userQuery = { status: { $nin: ['suspended', 'deleted'] } };

  if (currentUserId) userQuery._id = { $ne: currentUserId };
  if (currentUserGender) {
    userQuery.gender = currentUserGender === 'male' ? 'female' : 'male';
  }

  const matchingUsers = await User.find(userQuery).select('_id');
  const userIds = matchingUsers.map((u) => u._id);

  const profiles = await Profile.find({ user: { $in: userIds } })
    .populate('user', 'name gender dob phone email status profileType')
    .sort({ createdAt: -1 });

  return profiles;
}

// Contact details (phone/email) are only visible to active premium members.
async function applyContactGating(profile, viewerUser) {
  const plain = profile.toObject ? profile.toObject() : profile;
  const isOwnProfile = viewerUser && String(plain.user?._id) === String(viewerUser._id);

  let canViewContact = isOwnProfile;
  if (!canViewContact && viewerUser) {
    const membership = await membershipService.getStatus(viewerUser._id);
    canViewContact = membership.isActive;
  }

  if (!canViewContact && plain.user) {
    plain.user = { ...plain.user, phone: null, email: null };
  }

  plain.contactVisible = Boolean(canViewContact);
  return plain;
}

// Public profile page - looks it up by the Profile's own _id
// (ProfileCard uses profile._id when navigating, not user._id).
async function getProfileById(profileId, viewerUser) {
  const profile = await Profile.findById(profileId).populate('user', 'name gender dob phone email status profileType');
  if (!profile) {
    throw new ApiError(404, 'Profile not found.', 'PROFILE_NOT_FOUND');
  }
  return applyContactGating(profile, viewerUser);
}

module.exports = { getMyProfile, upsertMyProfile, requestVerification, browseProfiles, getProfileById };
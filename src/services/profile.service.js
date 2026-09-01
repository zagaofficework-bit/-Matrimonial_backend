const Profile = require('../models/Profile');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const membershipService = require('./membership.service');

// GET - apni profile dekhna
async function getMyProfile(userId) {
  const profile = await Profile.findOne({ user: userId });
  if (!profile) {
    throw new ApiError(404, 'Profile abhi tak bani nahi hai.', 'PROFILE_NOT_FOUND');
  }
  return profile;
}

// CREATE ya UPDATE - dono ek hi function se
async function upsertMyProfile(userId, payload) {
  const profile = await Profile.findOneAndUpdate(
    { user: userId },
    { $set: payload, user: userId },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );
  return profile;
}

// USER KHUD VERIFICATION REQUEST KAREGA
async function requestVerification(userId) {
  const profile = await Profile.findOne({ user: userId });
  if (!profile) {
    throw new ApiError(404, 'Profile nahi mili.', 'PROFILE_NOT_FOUND');
  }

  if (profile.verification.status === 'verified') {
    throw new ApiError(400, 'Profile pehle se verified hai.', 'ALREADY_VERIFIED');
  }

  profile.verification.status = 'pending';
  await profile.save();
  return profile;
}

// Home page ka "Browse Profiles" grid - saari active profiles list karta hai,
// khud ko aur suspended/deleted users ko exclude karke. Agar logged-in user
// ka gender pata hai to opposite gender automatically dikhata hai (jaise search me).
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

// Contact details (phone/email) sirf active premium members ko dikhte hain.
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

// Public profile page - Profile ki apni _id se dhundhta hai
// (ProfileCard navigate karte waqt profile._id use karta hai, user._id nahi).
async function getProfileById(profileId, viewerUser) {
  const profile = await Profile.findById(profileId).populate('user', 'name gender dob phone email status profileType');
  if (!profile) {
    throw new ApiError(404, 'Profile nahi mili.', 'PROFILE_NOT_FOUND');
  }
  return applyContactGating(profile, viewerUser);
}

module.exports = { getMyProfile, upsertMyProfile, requestVerification, browseProfiles, getProfileById };
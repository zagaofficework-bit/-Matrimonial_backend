const SavedProfile = require('../models/SavedProfile');
const Profile = require('../models/Profile');
const ApiError = require('../utils/ApiError');

// PROFILE KO SAVE (BOOKMARK) KARNA
async function saveProfile(userId, profileId) {
  const profile = await Profile.findById(profileId);
  if (!profile) {
    throw new ApiError(404, 'Profile nahi mili.', 'PROFILE_NOT_FOUND');
  }

  if (profile.user.toString() === userId.toString()) {
    throw new ApiError(400, 'Khud ki profile save nahi kar sakte.', 'INVALID_TARGET');
  }

  const existing = await SavedProfile.findOne({ user: userId, profile: profileId });
  if (existing) {
    // Idempotent rakha hai - dobara save call aane pe error na de, wahi record wapas de de
    return existing;
  }

  return SavedProfile.create({ user: userId, profile: profileId });
}

// PROFILE KO UNSAVE (REMOVE BOOKMARK) KARNA
async function unsaveProfile(userId, profileId) {
  const result = await SavedProfile.findOneAndDelete({ user: userId, profile: profileId });
  if (!result) {
    throw new ApiError(404, 'Ye profile saved list me nahi hai.', 'NOT_SAVED');
  }
  return result;
}

// SAARI SAVED PROFILES DEKHNA (Saved Profiles page ke liye - poori detail ke saath)
async function listSavedProfiles(userId) {
  const savedEntries = await SavedProfile.find({ user: userId })
    .sort({ createdAt: -1 })
    .populate({
      path: 'profile',
      populate: { path: 'user', select: 'name gender dob status' }
    });

  // Jis profile ka user delete/deactivate ho chuka ho ya profile khud delete ho
  // gayi ho, use list se drop kar dete hain (dangling reference).
  return savedEntries
    .filter((entry) => entry.profile && entry.profile.user)
    .map((entry) => ({ savedId: entry._id, savedAt: entry.createdAt, profile: entry.profile }));
}

// SIRF SAVED PROFILE IDS (Search/Home page pe har ProfileCard ka save-button
// state ek hi call me set karne ke liye - poori profile detail nahi chahiye)
async function listSavedProfileIds(userId) {
  const savedEntries = await SavedProfile.find({ user: userId }).select('profile');
  return savedEntries.map((entry) => entry.profile.toString());
}

module.exports = { saveProfile, unsaveProfile, listSavedProfiles, listSavedProfileIds };

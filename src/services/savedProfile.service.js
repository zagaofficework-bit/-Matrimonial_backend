const SavedProfile = require('../models/SavedProfile');
const Profile = require('../models/Profile');
const ApiError = require('../utils/ApiError');

// SAVE PROFILE (BOOKMARK)
async function saveProfile(userId, profileId) {
  const profile = await Profile.findById(profileId);

  if (!profile) {
    throw new ApiError(
      404,
      'Profile not found.',
      'PROFILE_NOT_FOUND'
    );
  }

  if (profile.user.toString() === userId.toString()) {
    throw new ApiError(
      400,
      'You cannot save your own profile.',
      'INVALID_TARGET'
    );
  }

  const existing = await SavedProfile.findOne({
    user: userId,
    profile: profileId
  });

  if (existing) {
    // Keep it idempotent - if the save request is repeated,
    // return the existing record instead of throwing an error.
    return existing;
  }

  return SavedProfile.create({
    user: userId,
    profile: profileId
  });
}

// UNSAVE PROFILE (REMOVE BOOKMARK)
async function unsaveProfile(userId, profileId) {
  const result = await SavedProfile.findOneAndDelete({
    user: userId,
    profile: profileId
  });

  if (!result) {
    throw new ApiError(
      404,
      'This profile is not in your saved list.',
      'NOT_SAVED'
    );
  }

  return result;
}

// GET ALL SAVED PROFILES
// Used by the Saved Profiles page - returns complete profile details.
async function listSavedProfiles(userId) {
  const savedEntries = await SavedProfile.find({ user: userId })
    .sort({ createdAt: -1 })
    .populate({
      path: 'profile',
      populate: {
        path: 'user',
        select: 'name gender dob status'
      }
    });

  // Remove profiles whose user has been deleted/deactivated
  // or whose profile itself has been deleted (dangling reference).
  return savedEntries
    .filter((entry) => entry.profile && entry.profile.user)
    .map((entry) => ({
      savedId: entry._id,
      savedAt: entry.createdAt,
      profile: entry.profile
    }));
}

// GET ONLY SAVED PROFILE IDS
// Used by Search/Home pages to set the save-button state
// for every ProfileCard with a single API call.
// Full profile details are not required here.
async function listSavedProfileIds(userId) {
  const savedEntries = await SavedProfile.find({ user: userId })
    .select('profile');

  return savedEntries.map((entry) => entry.profile.toString());
}

module.exports = {
  saveProfile,
  unsaveProfile,
  listSavedProfiles,
  listSavedProfileIds
};
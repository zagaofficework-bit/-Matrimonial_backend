const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/ApiResponse');
const profileService = require('../services/profile.service');

const getMyProfile = asyncHandler(async (req, res) => {
  const profile = await profileService.getMyProfile(req.user._id);
  return sendSuccess(res, 200, 'Profile fetched.', { profile });
});

const updateMyProfile = asyncHandler(async (req, res) => {
  const profile = await profileService.upsertMyProfile(req.user._id, req.body);
  return sendSuccess(res, 200, 'Profile updated.', { profile });
});

const requestVerification = asyncHandler(async (req, res) => {
  const profile = await profileService.requestVerification(req.user._id);
  return sendSuccess(res, 200, 'Verification request sent.', { profile });
});

// GET /api/profile/browse - Home/Search page's profile grid
const browseProfiles = asyncHandler(async (req, res) => {
  const currentUserId = req.user ? req.user._id : null;
  const currentUserGender = req.user ? req.user.gender : null;
  const profiles = await profileService.browseProfiles(currentUserId, currentUserGender);
  return sendSuccess(res, 200, 'Profiles fetched.', { profiles });
});

// GET /api/profile/:id - public profile of any member
// req.user comes from optionalAuth - will be undefined for guests, in that
// case profileService.getProfileById handles it itself (contact stays hidden).
const getProfileById = asyncHandler(async (req, res) => {
  const profile = await profileService.getProfileById(req.params.id, req.user);
  return sendSuccess(res, 200, 'Profile fetched.', { profile });
});

module.exports = { getMyProfile, updateMyProfile, requestVerification, browseProfiles, getProfileById };
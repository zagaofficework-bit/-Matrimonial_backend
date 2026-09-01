const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/ApiResponse');
const savedProfileService = require('../services/savedProfile.service');

const saveProfile = asyncHandler(async (req, res) => {
  const saved = await savedProfileService.saveProfile(req.user._id, req.params.profileId);
  return sendSuccess(res, 201, 'Profile save ho gayi.', { saved });
});

const unsaveProfile = asyncHandler(async (req, res) => {
  await savedProfileService.unsaveProfile(req.user._id, req.params.profileId);
  return sendSuccess(res, 200, 'Profile saved list se hata di gayi.', {});
});

const listSavedProfiles = asyncHandler(async (req, res) => {
  const savedProfiles = await savedProfileService.listSavedProfiles(req.user._id);
  return sendSuccess(res, 200, 'Saved profiles mil gayi.', { savedProfiles });
});

const listSavedProfileIds = asyncHandler(async (req, res) => {
  const profileIds = await savedProfileService.listSavedProfileIds(req.user._id);
  return sendSuccess(res, 200, 'Saved profile ids mil gaye.', { profileIds });
});

module.exports = { saveProfile, unsaveProfile, listSavedProfiles, listSavedProfileIds };

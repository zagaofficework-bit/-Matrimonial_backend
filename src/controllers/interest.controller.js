const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/ApiResponse');
const interestService = require('../services/interest.service');

const sendInterest = asyncHandler(async (req, res) => {
  const interest = await interestService.sendInterest(req.user._id, req.params.userId);
  return sendSuccess(res, 201, 'Interest sent.', { interest });
});

const getSentInterests = asyncHandler(async (req, res) => {
  const interests = await interestService.getSentInterests(req.user._id);
  return sendSuccess(res, 200, 'Sent interests retrieved.', { interests });
});

const getReceivedInterests = asyncHandler(async (req, res) => {
  const interests = await interestService.getReceivedInterests(req.user._id);
  return sendSuccess(res, 200, 'Received interests retrieved.', { interests });
});

const acceptInterest = asyncHandler(async (req, res) => {
  const interest = await interestService.acceptInterest(req.params.id, req.user._id);
  return sendSuccess(res, 200, "Interest accepted. It's a match!", { interest });
});

const declineInterest = asyncHandler(async (req, res) => {
  const interest = await interestService.declineInterest(req.params.id, req.user._id);
  return sendSuccess(res, 200, 'Interest declined.', { interest });
});

const getMatches = asyncHandler(async (req, res) => {
  const matches = await interestService.getMatches(req.user._id);
  return sendSuccess(res, 200, 'Matches retrieved.', { matches });
});

const getConnectionStatus = asyncHandler(async (req, res) => {
  const status = await interestService.getConnectionStatus(req.user._id, req.params.userId);
  return sendSuccess(res, 200, 'Connection status retrieved.', status);
});

module.exports = {
  sendInterest,
  getSentInterests,
  getReceivedInterests,
  acceptInterest,
  declineInterest,
  getMatches,
  getConnectionStatus
};
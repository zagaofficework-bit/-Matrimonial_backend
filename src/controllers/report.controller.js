const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/ApiResponse');
const reportService = require('../services/report.service');

const createReport = asyncHandler(async (req, res) => {
  const { reason, description } = req.body;
  const report = await reportService.createReport(req.user._id, req.params.userId, reason, description);
  return sendSuccess(res, 201, 'Report submit ho gayi.', { report });
});

const getMyReports = asyncHandler(async (req, res) => {
  const reports = await reportService.getMyReports(req.user._id);
  return sendSuccess(res, 200, 'Aapki reports mil gayi.', { reports });
});

module.exports = { createReport, getMyReports };
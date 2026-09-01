const Report = require('../models/Report');
const ApiError = require('../utils/ApiError');

// USER KISI KO REPORT KAREGA
async function createReport(reporterId, reportedUserId, reason, description) {
  if (reporterId.toString() === reportedUserId.toString()) {
    throw new ApiError(400, 'Khud ko report nahi kar sakte.', 'INVALID_TARGET');
  }

  const report = await Report.create({
    reportedBy: reporterId,
    reportedUser: reportedUserId,
    reason,
    description
  });

  return report;
}

// USER APNI BHEJI HUI REPORTS DEKH SAKE (optional but useful)
async function getMyReports(userId) {
  return Report.find({ reportedBy: userId }).sort({ createdAt: -1 });
}

module.exports = { createReport, getMyReports };
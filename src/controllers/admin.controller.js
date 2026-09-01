const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/ApiResponse');
const adminService = require('../services/admin.service');
const revenueService = require('../services/revenue.service');

const listUsers = asyncHandler(async (req, res) => {
  const result = await adminService.listUsers(req.validatedQuery);
  return sendSuccess(res, 200, 'Users mil gaye.', result);
});

const getUser = asyncHandler(async (req, res) => {
  const result = await adminService.getUserDetail(req.params.id);
  return sendSuccess(res, 200, 'User mil gaya.', result);
});

const suspendUser = asyncHandler(async (req, res) => {
  const user = await adminService.suspendUser(req.params.id, req.user._id);
  return sendSuccess(res, 200, 'User suspend ho gaya.', { user });
});

const activateUser = asyncHandler(async (req, res) => {
  const user = await adminService.activateUser(req.params.id, req.user._id);
  return sendSuccess(res, 200, 'User activate ho gaya.', { user });
});

const blockUser = asyncHandler(async (req, res) => {
  const user = await adminService.blockUser(req.params.id, req.user._id);
  return sendSuccess(res, 200, 'User block ho gaya.', { user });
});

const unblockUser = asyncHandler(async (req, res) => {
  const user = await adminService.unblockUser(req.params.id, req.user._id);
  return sendSuccess(res, 200, 'User unblock ho gaya.', { user });
});

const deleteUser = asyncHandler(async (req, res) => {
  const user = await adminService.deleteUser(req.params.id, req.user._id);
  return sendSuccess(res, 200, 'User delete ho gaya.', { user });
});

const listPendingVerifications = asyncHandler(async (req, res) => {
  const result = await adminService.listPendingVerifications(req.validatedQuery);
  return sendSuccess(res, 200, 'Pending verifications mil gayi.', result);
});

const verifyProfile = asyncHandler(async (req, res) => {
  const profile = await adminService.verifyProfile(req.params.id, req.user._id);
  return sendSuccess(res, 200, 'Profile verify ho gayi.', { profile });
});

const rejectProfile = asyncHandler(async (req, res) => {
  const profile = await adminService.rejectProfile(req.params.id, req.user._id, req.body.reason);
  return sendSuccess(res, 200, 'Profile reject ho gayi.', { profile });
});

const listReports = asyncHandler(async (req, res) => {
  const result = await adminService.listReports(req.validatedQuery);
  return sendSuccess(res, 200, 'Reports mil gayi.', result);
});

const getReport = asyncHandler(async (req, res) => {
  const report = await adminService.getReportById(req.params.id);
  return sendSuccess(res, 200, 'Report mil gayi.', { report });
});

const updateReportStatus = asyncHandler(async (req, res) => {
  const { status, blockReportedUser } = req.body;
  const report = await adminService.updateReportStatus(req.params.id, status, blockReportedUser, req.user._id);
  return sendSuccess(res, 200, 'Report status update ho gaya.', { report });
});

const getDashboardStats = asyncHandler(async (req, res) => {
  const stats = await adminService.getDashboardStats();
  return sendSuccess(res, 200, 'Dashboard stats mil gaye.', { stats });
});

const listPendingPhotos = asyncHandler(async (req, res) => {
  const photos = await adminService.listPendingPhotos();
  return sendSuccess(res, 200, 'Pending photos mil gaye.', { photos });
});

const approvePhoto = asyncHandler(async (req, res) => {
  const profile = await adminService.approvePhoto(req.params.profileId, req.params.photoId, req.user._id);
  return sendSuccess(res, 200, 'Photo approve ho gayi.', { profile });
});

const rejectPhoto = asyncHandler(async (req, res) => {
  const profile = await adminService.rejectPhoto(req.params.profileId, req.params.photoId, req.body.reason, req.user._id);
  return sendSuccess(res, 200, 'Photo reject ho gayi.', { profile });
});

const changeUserRole = asyncHandler(async (req, res) => {
  const user = await adminService.changeUserRole(req.params.id, req.body.role, req.user._id);
  return sendSuccess(res, 200, 'Role change ho gaya.', { user });
});

const listAuditLogs = asyncHandler(async (req, res) => {
  const result = await adminService.listAuditLogs(req.validatedQuery);
  return sendSuccess(res, 200, 'Audit logs mil gaye.', result);
});

// ---- Staff / RBAC ----
const listStaff = asyncHandler(async (req, res) => {
  const staff = await adminService.listStaff();
  return sendSuccess(res, 200, 'Staff list mil gayi.', { staff });
});

const assignStaffRole = asyncHandler(async (req, res) => {
  const { role, permissions } = req.body;
  const user = await adminService.assignStaffRole(req.params.id, role, permissions, req.user._id);
  return sendSuccess(res, 200, 'Staff role assign ho gaya.', { user });
});

const revokeStaffAccess = asyncHandler(async (req, res) => {
  const user = await adminService.revokeStaffAccess(req.params.id, req.user._id);
  return sendSuccess(res, 200, 'Staff access revoke ho gayi.', { user });
});

// ---- Revenue / Transactions ----
const listTransactions = asyncHandler(async (req, res) => {
  const result = await revenueService.listTransactions(req.validatedQuery);
  return sendSuccess(res, 200, 'Transactions mil gaye.', result);
});

const getRevenueAnalytics = asyncHandler(async (req, res) => {
  const analytics = await revenueService.getRevenueAnalytics();
  return sendSuccess(res, 200, 'Revenue analytics mil gaye.', { analytics });
});

module.exports = {
  listUsers,
  getUser,
  suspendUser,
  activateUser,
  blockUser,
  unblockUser,
  deleteUser,
  listPendingVerifications,
  verifyProfile,
  rejectProfile,
  listReports,
  getReport,
  updateReportStatus,
  getDashboardStats,
  listPendingPhotos,
  approvePhoto,
  rejectPhoto,
  changeUserRole,
  listAuditLogs,
  listStaff,
  assignStaffRole,
  revokeStaffAccess,
  listTransactions,
  getRevenueAnalytics
};

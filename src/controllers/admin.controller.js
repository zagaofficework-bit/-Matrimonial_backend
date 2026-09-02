// ===== admin.controller.js =====
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/ApiResponse');
const adminService = require('../services/admin.service');
const revenueService = require('../services/revenue.service');

const listUsers = asyncHandler(async (req, res) => {
  const result = await adminService.listUsers(req.validatedQuery);
  return sendSuccess(res, 200, 'Users fetched.', result);
});

const getUser = asyncHandler(async (req, res) => {
  const result = await adminService.getUserDetail(req.params.id);
  return sendSuccess(res, 200, 'User fetched.', result);
});

const suspendUser = asyncHandler(async (req, res) => {
  const user = await adminService.suspendUser(req.params.id, req.user._id);
  return sendSuccess(res, 200, 'User suspended.', { user });
});

const activateUser = asyncHandler(async (req, res) => {
  const user = await adminService.activateUser(req.params.id, req.user._id);
  return sendSuccess(res, 200, 'User activated.', { user });
});

const blockUser = asyncHandler(async (req, res) => {
  const user = await adminService.blockUser(req.params.id, req.user._id);
  return sendSuccess(res, 200, 'User blocked.', { user });
});

const unblockUser = asyncHandler(async (req, res) => {
  const user = await adminService.unblockUser(req.params.id, req.user._id);
  return sendSuccess(res, 200, 'User unblocked.', { user });
});

const deleteUser = asyncHandler(async (req, res) => {
  const user = await adminService.deleteUser(req.params.id, req.user._id);
  return sendSuccess(res, 200, 'User deleted.', { user });
});

const listPendingVerifications = asyncHandler(async (req, res) => {
  const result = await adminService.listPendingVerifications(req.validatedQuery);
  return sendSuccess(res, 200, 'Pending verifications fetched.', result);
});

const verifyProfile = asyncHandler(async (req, res) => {
  const profile = await adminService.verifyProfile(req.params.id, req.user._id);
  return sendSuccess(res, 200, 'Profile verified.', { profile });
});

const rejectProfile = asyncHandler(async (req, res) => {
  const profile = await adminService.rejectProfile(req.params.id, req.user._id, req.body.reason);
  return sendSuccess(res, 200, 'Profile rejected.', { profile });
});

const listReports = asyncHandler(async (req, res) => {
  const result = await adminService.listReports(req.validatedQuery);
  return sendSuccess(res, 200, 'Reports fetched.', result);
});

const getReport = asyncHandler(async (req, res) => {
  const report = await adminService.getReportById(req.params.id);
  return sendSuccess(res, 200, 'Report fetched.', { report });
});

const updateReportStatus = asyncHandler(async (req, res) => {
  const { status, blockReportedUser } = req.body;
  const report = await adminService.updateReportStatus(req.params.id, status, blockReportedUser, req.user._id);
  return sendSuccess(res, 200, 'Report status updated.', { report });
});

const getDashboardStats = asyncHandler(async (req, res) => {
  const stats = await adminService.getDashboardStats();
  return sendSuccess(res, 200, 'Dashboard stats fetched.', { stats });
});

const listPendingPhotos = asyncHandler(async (req, res) => {
  const photos = await adminService.listPendingPhotos();
  return sendSuccess(res, 200, 'Pending photos fetched.', { photos });
});

const approvePhoto = asyncHandler(async (req, res) => {
  const profile = await adminService.approvePhoto(req.params.profileId, req.params.photoId, req.user._id);
  return sendSuccess(res, 200, 'Photo approved.', { profile });
});

const rejectPhoto = asyncHandler(async (req, res) => {
  const profile = await adminService.rejectPhoto(req.params.profileId, req.params.photoId, req.body.reason, req.user._id);
  return sendSuccess(res, 200, 'Photo rejected.', { profile });
});

const changeUserRole = asyncHandler(async (req, res) => {
  const user = await adminService.changeUserRole(req.params.id, req.body.role, req.user._id);
  return sendSuccess(res, 200, 'Role changed.', { user });
});

const listAuditLogs = asyncHandler(async (req, res) => {
  const result = await adminService.listAuditLogs(req.validatedQuery);
  return sendSuccess(res, 200, 'Audit logs fetched.', result);
});

// ---- Staff / RBAC ----
const listStaff = asyncHandler(async (req, res) => {
  const staff = await adminService.listStaff();
  return sendSuccess(res, 200, 'Staff list fetched.', { staff });
});

const assignStaffRole = asyncHandler(async (req, res) => {
  const { role, permissions } = req.body;
  const user = await adminService.assignStaffRole(req.params.id, role, permissions, req.user._id);
  return sendSuccess(res, 200, 'Staff role assigned.', { user });
});

const revokeStaffAccess = asyncHandler(async (req, res) => {
  const user = await adminService.revokeStaffAccess(req.params.id, req.user._id);
  return sendSuccess(res, 200, 'Staff access revoked.', { user });
});

// ---- Revenue / Transactions ----
const listTransactions = asyncHandler(async (req, res) => {
  const result = await revenueService.listTransactions(req.validatedQuery);
  return sendSuccess(res, 200, 'Transactions fetched.', result);
});

const getRevenueAnalytics = asyncHandler(async (req, res) => {
  const analytics = await revenueService.getRevenueAnalytics();
  return sendSuccess(res, 200, 'Revenue analytics fetched.', { analytics });
});

module.exports = {
  listUsers, getUser, suspendUser, activateUser, blockUser, unblockUser, deleteUser,
  listPendingVerifications, verifyProfile, rejectProfile, listReports, getReport,
  updateReportStatus, getDashboardStats, listPendingPhotos, approvePhoto, rejectPhoto,
  changeUserRole, listAuditLogs, listStaff, assignStaffRole, revokeStaffAccess,
  listTransactions, getRevenueAnalytics
};
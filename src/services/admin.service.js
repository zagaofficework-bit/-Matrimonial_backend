const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const Profile = require('../models/Profile');
const Report = require('../models/Report');
const Match = require('../models/Match');
const Message = require('../models/Message');
const Conversation = require('../models/Conversation');
const Membership = require('../models/Membership');
const Transaction = require('../models/Transaction');
const auditLogService = require('./auditLog.service');

const STAFF_ROLES = ['moderator', 'admin', 'super_admin'];

// SAARE USERS LIST KARNA (search + filter + pagination ke saath)
async function listUsers({ search, status, role, page = 1, limit = 20 } = {}) {
  const query = {};
  if (status) query.status = status;
  if (role) query.role = role;
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { phone: { $regex: search, $options: 'i' } }
    ];
  }

  const skip = (page - 1) * limit;

  const [users, total] = await Promise.all([
    User.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(query)
  ]);

  return { users, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
}

// EK USER KI POORI DETAIL (profile + membership + reports summary bhi saath)
async function getUserById(userId) {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, 'User nahi mila.', 'USER_NOT_FOUND');
  }
  return user;
}

async function getUserDetail(userId) {
  const user = await getUserById(userId);
  const [profile, membership, reportsAgainst] = await Promise.all([
    Profile.findOne({ user: userId }),
    Membership.findOne({ user: userId }).populate('plan', 'name slug'),
    Report.countDocuments({ reportedUser: userId })
  ]);
  return { user, profile, membership, reportsAgainstCount: reportsAgainst };
}

// USER KO SUSPEND KARNA (poora account band) - audit log ke saath
async function suspendUser(userId, adminId) {
  const user = await getUserById(userId);
  user.status = 'suspended';
  await user.save();
  await auditLogService.logAction(adminId, 'suspend_user', 'User', userId);
  return user;
}

// USER KO WAPAS ACTIVATE KARNA - audit log ke saath
async function activateUser(userId, adminId) {
  const user = await getUserById(userId);
  user.status = 'active';
  await user.save();
  await auditLogService.logAction(adminId, 'activate_user', 'User', userId);
  return user;
}

// USER KO BLOCK KARNA (halka restriction) - audit log ke saath
async function blockUser(userId, adminId) {
  const user = await getUserById(userId);
  user.isBlocked = true;
  await user.save();
  await auditLogService.logAction(adminId, 'block_user', 'User', userId);
  return user;
}

// USER KO UNBLOCK KARNA - audit log ke saath
async function unblockUser(userId, adminId) {
  const user = await getUserById(userId);
  user.isBlocked = false;
  await user.save();
  await auditLogService.logAction(adminId, 'unblock_user', 'User', userId);
  return user;
}

// USER KO SOFT-DELETE KARNA - audit log ke saath
async function deleteUser(userId, adminId) {
  const user = await getUserById(userId);
  user.status = 'deleted';
  await user.save();
  await auditLogService.logAction(adminId, 'delete_user', 'User', userId);
  return user;
}

// PENDING VERIFICATION WALI PROFILES LIST KARNA (KYC queue)
async function listPendingVerifications({ page = 1, limit = 20 } = {}) {
  const skip = (page - 1) * limit;
  const [profiles, total] = await Promise.all([
    Profile.find({ 'verification.status': 'pending' })
      .populate('user', 'name email phone')
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(limit),
    Profile.countDocuments({ 'verification.status': 'pending' })
  ]);
  return { profiles, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
}

// PROFILE KO VERIFY KARNA - audit log ke saath
async function verifyProfile(profileId, adminId) {
  const profile = await Profile.findById(profileId);
  if (!profile) {
    throw new ApiError(404, 'Profile nahi mili.', 'PROFILE_NOT_FOUND');
  }
  profile.verification.status = 'verified';
  profile.verification.reviewedBy = adminId;
  profile.verification.reviewedAt = new Date();
  profile.verification.rejectionReason = undefined;
  await profile.save();
  await auditLogService.logAction(adminId, 'verify_profile', 'Profile', profileId);
  return profile;
}

// PROFILE KO REJECT KARNA - audit log ke saath (pehle missing tha)
async function rejectProfile(profileId, adminId, reason) {
  const profile = await Profile.findById(profileId);
  if (!profile) {
    throw new ApiError(404, 'Profile nahi mili.', 'PROFILE_NOT_FOUND');
  }
  profile.verification.status = 'rejected';
  profile.verification.reviewedBy = adminId;
  profile.verification.reviewedAt = new Date();
  profile.verification.rejectionReason = reason;
  await profile.save();
  await auditLogService.logAction(adminId, 'reject_profile', 'Profile', profileId, { reason });
  return profile;
}

// SAARI REPORTS LIST KARNA (status filter ke saath) - Abuse Reports Hub
async function listReports({ status, page = 1, limit = 20 } = {}) {
  const query = {};
  if (status) query.status = status;

  const skip = (page - 1) * limit;
  const [reports, total] = await Promise.all([
    Report.find(query)
      .populate('reportedBy', 'name email')
      .populate('reportedUser', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Report.countDocuments(query)
  ]);
  return { reports, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
}

// EK REPORT KI DETAIL
async function getReportById(reportId) {
  const report = await Report.findById(reportId)
    .populate('reportedBy', 'name email phone')
    .populate('reportedUser', 'name email phone');
  if (!report) {
    throw new ApiError(404, 'Report nahi mili.', 'REPORT_NOT_FOUND');
  }
  return report;
}

// REPORT KA STATUS UPDATE KARNA (+ optionally reported user ko ban) - audit log ke saath
async function updateReportStatus(reportId, status, blockReportedUser = false, adminId) {
  const report = await Report.findById(reportId);
  if (!report) {
    throw new ApiError(404, 'Report nahi mili.', 'REPORT_NOT_FOUND');
  }
  report.status = status;
  await report.save();
  if (blockReportedUser) {
    await blockUser(report.reportedUser, adminId);
  }
  await auditLogService.logAction(adminId, 'update_report_status', 'Report', reportId, { status, blockReportedUser });
  return report;
}

// DASHBOARD KE LIYE SAARE STATS EK SAATH - Users, Revenue, KYC (Dashboard KPI Analytics)
async function getDashboardStats() {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [
    totalUsers, activeUsers, suspendedUsers, blockedUsers,
    totalMatches, totalConversations, totalMessages,
    kycPending, kycVerified, kycRejected, kycNotSubmitted,
    pendingReports,
    revenueTotalAgg, revenueMonthAgg, activeMemberships
  ] = await Promise.all([
    User.countDocuments({}),
    User.countDocuments({ status: 'active' }),
    User.countDocuments({ status: 'suspended' }),
    User.countDocuments({ isBlocked: true }),
    Match.countDocuments({}),
    Conversation.countDocuments({}),
    Message.countDocuments({}),
    Profile.countDocuments({ 'verification.status': 'pending' }),
    Profile.countDocuments({ 'verification.status': 'verified' }),
    Profile.countDocuments({ 'verification.status': 'rejected' }),
    Profile.countDocuments({ 'verification.status': 'not_submitted' }),
    Report.countDocuments({ status: 'pending' }),
    Transaction.aggregate([{ $match: { status: 'paid' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
    Transaction.aggregate([{ $match: { status: 'paid', createdAt: { $gte: startOfMonth } } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
    Membership.countDocuments({ isActive: true })
  ]);

  return {
    users: { total: totalUsers, active: activeUsers, suspended: suspendedUsers, blocked: blockedUsers },
    engagement: { totalMatches, totalConversations, totalMessages },
    kyc: { pending: kycPending, verified: kycVerified, rejected: kycRejected, notSubmitted: kycNotSubmitted },
    revenue: { total: revenueTotalAgg[0]?.total || 0, thisMonth: revenueMonthAgg[0]?.total || 0, activeMemberships },
    pendingActions: { verifications: kycPending, reports: pendingReports }
  };
}

// PENDING PHOTOS DHOONDHNA (saari profiles me se) - Photo Moderation queue
async function listPendingPhotos() {
  const profiles = await Profile.find({ 'photos.moderationStatus': 'pending' })
    .populate('user', 'name email phone')
    .select('user photos');

  const pendingPhotos = [];
  profiles.forEach((profile) => {
    profile.photos.forEach((photo) => {
      if (photo.moderationStatus === 'pending') {
        pendingPhotos.push({
          profileId: profile._id,
          user: profile.user,
          photoId: photo._id,
          url: photo.url
        });
      }
    });
  });
  return pendingPhotos;
}

// PHOTO APPROVE KARNA - audit log ke saath
async function approvePhoto(profileId, photoId, adminId) {
  const profile = await Profile.findById(profileId);
  if (!profile) {
    throw new ApiError(404, 'Profile nahi mili.', 'PROFILE_NOT_FOUND');
  }
  const photo = profile.photos.id(photoId);
  if (!photo) {
    throw new ApiError(404, 'Photo nahi mili.', 'PHOTO_NOT_FOUND');
  }
  photo.moderationStatus = 'approved';
  await profile.save();
  await auditLogService.logAction(adminId, 'approve_photo', 'Profile', profileId, { photoId });
  return profile;
}

// PHOTO REJECT KARNA - audit log ke saath
async function rejectPhoto(profileId, photoId, reason, adminId) {
  const profile = await Profile.findById(profileId);
  if (!profile) {
    throw new ApiError(404, 'Profile nahi mili.', 'PROFILE_NOT_FOUND');
  }
  const photo = profile.photos.id(photoId);
  if (!photo) {
    throw new ApiError(404, 'Photo nahi mili.', 'PHOTO_NOT_FOUND');
  }
  photo.moderationStatus = 'rejected';
  photo.rejectionReason = reason;
  await profile.save();
  await auditLogService.logAction(adminId, 'reject_photo', 'Profile', profileId, { photoId, reason });
  return profile;
}

// USER KA ROLE CHANGE KARNA (sirf super_admin kar sakta hai) - audit log ke saath
async function changeUserRole(userId, newRole, adminId) {
  const validRoles = ['member', 'moderator', 'admin', 'super_admin'];
  if (!validRoles.includes(newRole)) {
    throw new ApiError(400, 'Invalid role.', 'INVALID_ROLE');
  }
  const user = await getUserById(userId);
  const oldRole = user.role;
  user.role = newRole;
  await user.save();
  await auditLogService.logAction(adminId, 'change_user_role', 'User', userId, { oldRole, newRole });
  return user;
}

// ---- Multi-Admin RBAC: Staff Management ----

// Saare staff members (moderator/admin/super_admin) list karna
async function listStaff() {
  return User.find({ role: { $in: STAFF_ROLES } }).sort({ createdAt: -1 });
}

// Naye staff member ko role/permissions dena (existing member ko promote karna)
async function assignStaffRole(userId, role, permissions = [], adminId) {
  if (!STAFF_ROLES.includes(role)) {
    throw new ApiError(400, 'Invalid staff role.', 'INVALID_ROLE');
  }
  const user = await getUserById(userId);
  const oldRole = user.role;
  const oldPermissions = user.permissions;
  user.role = role;
  user.permissions = permissions;
  await user.save();
  await auditLogService.logAction(adminId, 'assign_staff_role', 'User', userId, {
    oldRole, newRole: role, oldPermissions, newPermissions: permissions
  });
  return user;
}

// Staff ko wapas normal member bana dena (access revoke) - super_admin ko kabhi revoke nahi kar sakte yahan se
async function revokeStaffAccess(userId, adminId) {
  const user = await getUserById(userId);
  if (user.role === 'super_admin') {
    throw new ApiError(403, 'Super admin ki access yahan se revoke nahi ho sakti.', 'CANNOT_REVOKE_SUPER_ADMIN');
  }
  user.role = 'member';
  user.permissions = [];
  await user.save();
  await auditLogService.logAction(adminId, 'revoke_staff_access', 'User', userId);
  return user;
}

// SAARE AUDIT LOGS DEKHNA (System Audit Logs & Staff Action Tracker) - filters ke saath
async function listAuditLogs(filters) {
  return auditLogService.listLogs(filters);
}

module.exports = {
  listUsers,
  getUserById,
  getUserDetail,
  suspendUser,
  activateUser,
  blockUser,
  unblockUser,
  deleteUser,
  listPendingVerifications,
  verifyProfile,
  rejectProfile,
  listReports,
  getReportById,
  updateReportStatus,
  getDashboardStats,
  listPendingPhotos,
  approvePhoto,
  rejectPhoto,
  changeUserRole,
  listStaff,
  assignStaffRole,
  revokeStaffAccess,
  listAuditLogs
};

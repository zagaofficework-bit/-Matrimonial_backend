const express = require('express');
const controller = require('../controllers/admin.controller');
const planController = require('../controllers/plan.controller');
const validate = require('../middlewares/validate');
const { protect } = require('../middlewares/auth.middleware');
const { restrictTo } = require('../middlewares/admin.middleware');
const { requirePermission } = require('../middlewares/permission.middleware');
const {
  userIdParamSchema,
  listUsersQuerySchema,
  rejectProfileSchema,
  rejectPhotoSchema,
  listReportsQuerySchema,
  updateReportStatusSchema,
  changeRoleSchema,
  assignStaffRoleSchema,
  listAuditLogsQuerySchema,
  listTransactionsQuerySchema
} = require('../validators/admin.validator');
const { createPlanSchema, updatePlanSchema, planIdParamSchema } = require('../validators/plan.validator');

const router = express.Router();

// Har route pe pehle login check, phir broad role check (staff).
// Fine-grained RBAC (kaun kya kar sakta hai) requirePermission() se hota hai neeche.
// NOTE: 'moderator' ab yahan tak pahunch sakta hai (pehle sirf admin/super_admin the) -
// isse content moderation staff ko separate, kam-privilege accounts diye ja sakte hain.
router.use(protect, restrictTo('moderator', 'admin', 'super_admin'));

// Dashboard KPI Analytics (Users, Revenue, KYC) - sabhi staff dekh sakte hain
router.get('/dashboard/stats', controller.getDashboardStats);

// User Directory & Profile Management
router.get('/users', requirePermission('users:manage'), validate(listUsersQuerySchema, 'query'), controller.listUsers);
router.get('/users/:id', requirePermission('users:manage'), validate(userIdParamSchema, 'params'), controller.getUser);
router.put('/users/:id/suspend', requirePermission('users:manage'), validate(userIdParamSchema, 'params'), controller.suspendUser);
router.put('/users/:id/activate', requirePermission('users:manage'), validate(userIdParamSchema, 'params'), controller.activateUser);
router.put('/users/:id/block', requirePermission('users:manage'), validate(userIdParamSchema, 'params'), controller.blockUser);
router.put('/users/:id/unblock', requirePermission('users:manage'), validate(userIdParamSchema, 'params'), controller.unblockUser);
router.delete('/users/:id', requirePermission('users:manage'), validate(userIdParamSchema, 'params'), controller.deleteUser);
router.put(
  '/users/:id/change-role',
  restrictTo('super_admin'),
  validate(userIdParamSchema, 'params'),
  validate(changeRoleSchema),
  controller.changeUserRole
);

// Photo Moderation & Content Approval Workflow
router.get('/photos/pending', requirePermission('content:moderate'), controller.listPendingPhotos);
router.put('/photos/:profileId/:photoId/approve', requirePermission('content:moderate'), controller.approvePhoto);
router.put(
  '/photos/:profileId/:photoId/reject',
  requirePermission('content:moderate'),
  validate(rejectPhotoSchema),
  controller.rejectPhoto
);

// Profile / KYC Verification
router.get('/verifications', requirePermission('content:moderate'), validate(listUsersQuerySchema, 'query'), controller.listPendingVerifications);
router.put('/verifications/:id/verify', requirePermission('content:moderate'), validate(userIdParamSchema, 'params'), controller.verifyProfile);
router.put(
  '/verifications/:id/reject',
  requirePermission('content:moderate'),
  validate(userIdParamSchema, 'params'),
  validate(rejectProfileSchema, 'body'),
  controller.rejectProfile
);

// Abuse Reports Hub & User Banning System
router.get('/reports', requirePermission('reports:manage'), validate(listReportsQuerySchema, 'query'), controller.listReports);
router.get('/reports/:id', requirePermission('reports:manage'), validate(userIdParamSchema, 'params'), controller.getReport);
router.put(
  '/reports/:id/status',
  requirePermission('reports:manage'),
  validate(userIdParamSchema, 'params'),
  validate(updateReportStatusSchema, 'body'),
  controller.updateReportStatus
);

// Membership Tier & Pricing Plan Manager
router.get('/plans', requirePermission('finance:manage'), planController.listPlans);
router.post('/plans', requirePermission('finance:manage'), validate(createPlanSchema), planController.createPlan);
router.post('/plans/seed-defaults', requirePermission('finance:manage'), planController.seedDefaultPlans);
router.put(
  '/plans/:id',
  requirePermission('finance:manage'),
  validate(planIdParamSchema, 'params'),
  validate(updatePlanSchema),
  planController.updatePlan
);
router.put(
  '/plans/:id/toggle',
  requirePermission('finance:manage'),
  validate(planIdParamSchema, 'params'),
  planController.togglePlanActive
);
router.delete(
  '/plans/:id',
  requirePermission('finance:manage'),
  validate(planIdParamSchema, 'params'),
  planController.deletePlan
);

// Revenue Analytics & Transaction Logs
router.get('/revenue/analytics', requirePermission('finance:manage'), controller.getRevenueAnalytics);
router.get('/revenue/transactions', requirePermission('finance:manage'), validate(listTransactionsQuerySchema, 'query'), controller.listTransactions);

// Multi-Admin RBAC (Role-Based Access Control) - staff management, super_admin only
router.get('/staff', restrictTo('super_admin'), controller.listStaff);
router.put(
  '/staff/:id/role',
  restrictTo('super_admin'),
  validate(userIdParamSchema, 'params'),
  validate(assignStaffRoleSchema),
  controller.assignStaffRole
);
router.put('/staff/:id/revoke', restrictTo('super_admin'), validate(userIdParamSchema, 'params'), controller.revokeStaffAccess);

// System Audit Logs & Staff Action Tracker
router.get('/audit-logs', requirePermission('audit:view'), validate(listAuditLogsQuerySchema, 'query'), controller.listAuditLogs);

module.exports = router;

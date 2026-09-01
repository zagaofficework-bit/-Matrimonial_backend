const Joi = require('joi');

const userIdParamSchema = Joi.object({
  id: Joi.string()
    .pattern(/^[0-9a-fA-F]{24}$/)
    .required()
    .messages({ 'string.pattern.base': 'Invalid ID format' })
});

const listUsersQuerySchema = Joi.object({
  search: Joi.string().max(100).optional(),
  status: Joi.string()
    .valid('incomplete', 'pending_approval', 'active', 'deactivated', 'matrimony_closed', 'suspended', 'deleted')
    .optional(),
  role: Joi.string().valid('member', 'moderator', 'admin', 'super_admin').optional(),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(50).default(20)
});

const rejectProfileSchema = Joi.object({
  reason: Joi.string().max(500).required()
});

const rejectPhotoSchema = Joi.object({
  reason: Joi.string().max(500).required()
});

const listReportsQuerySchema = Joi.object({
  status: Joi.string().valid('pending', 'reviewed', 'action_taken', 'dismissed').optional(),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(50).default(20)
});

const updateReportStatusSchema = Joi.object({
  status: Joi.string().valid('pending', 'reviewed', 'action_taken', 'dismissed').required(),
  blockReportedUser: Joi.boolean().optional()
});

const changeRoleSchema = Joi.object({
  role: Joi.string().valid('member', 'moderator', 'admin', 'super_admin').required()
});

const PERMISSION_VALUES = ['users:manage', 'content:moderate', 'reports:manage', 'finance:manage', 'staff:manage', 'audit:view'];

const assignStaffRoleSchema = Joi.object({
  role: Joi.string().valid('moderator', 'admin', 'super_admin').required(),
  permissions: Joi.array().items(Joi.string().valid(...PERMISSION_VALUES)).default([])
});

const listAuditLogsQuerySchema = Joi.object({
  action: Joi.string().max(100).optional(),
  admin: Joi.string().pattern(/^[0-9a-fA-F]{24}$/).optional(),
  targetType: Joi.string().max(50).optional(),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(50)
});

const listTransactionsQuerySchema = Joi.object({
  status: Joi.string().valid('created', 'paid', 'failed').optional(),
  planSlug: Joi.string().optional(),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(50).default(20)
});

module.exports = {
  userIdParamSchema,
  listUsersQuerySchema,
  rejectProfileSchema,
  rejectPhotoSchema,
  listReportsQuerySchema,
  updateReportStatusSchema,
  changeRoleSchema,
  assignStaffRoleSchema,
  listAuditLogsQuerySchema,
  listTransactionsQuerySchema,
  PERMISSION_VALUES
};

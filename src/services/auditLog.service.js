const AuditLog = require('../models/AuditLog');

// Ye service admin.controller/admin.service me hi refer kiya jaa raha tha
// lekin file exist nahi karti thi - isse pura /api/admin/* route crash
// ho jaata tha (require error) as soon as server start hota. Ab fix hai.
async function logAction(adminId, action, targetType, targetId, metadata = {}, ipAddress) {
  try {
    await AuditLog.create({
      admin: adminId,
      action,
      targetType,
      targetId,
      metadata,
      ipAddress
    });
  } catch (err) {
    // Audit logging kabhi bhi main action ko fail nahi karni chahiye
    console.error('[auditLog] Failed to write audit log:', err.message);
  }
}

async function listLogs({ action, admin, targetType, page = 1, limit = 50 } = {}) {
  const query = {};
  if (action) query.action = action;
  if (admin) query.admin = admin;
  if (targetType) query.targetType = targetType;

  const skip = (page - 1) * limit;
  const [logs, total] = await Promise.all([
    AuditLog.find(query)
      .populate('admin', 'name email role')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    AuditLog.countDocuments(query)
  ]);

  return { logs, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
}

module.exports = { logAction, listLogs };

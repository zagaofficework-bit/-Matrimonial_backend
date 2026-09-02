const mongoose = require('mongoose');

const { Schema } = mongoose;

// Every sensitive admin/staff action gets recorded here - "who did what, when"
const auditLogSchema = new Schema(
  {
    admin: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    action: { type: String, required: true }, // e.g. 'suspend_user', 'verify_profile'
    targetType: { type: String }, // e.g. 'User', 'Profile', 'Report', 'Plan'
    targetId: { type: Schema.Types.ObjectId },
    metadata: { type: Schema.Types.Mixed }, // extra context (reason, old/new values, etc.)
    ipAddress: { type: String }
  },
  { timestamps: true }
);

auditLogSchema.index({ createdAt: -1 });
auditLogSchema.index({ action: 1, createdAt: -1 });

const AuditLog = mongoose.model('AuditLog', auditLogSchema);
module.exports = AuditLog;
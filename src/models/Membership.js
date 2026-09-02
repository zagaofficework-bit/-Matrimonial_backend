const mongoose = require('mongoose');

const { Schema } = mongoose;

// User's current/active membership - kept as a separate model (to keep
// the User model from getting heavy, and to keep history/expiry logic isolated here)
const membershipSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    plan: { type: Schema.Types.ObjectId, ref: 'Plan' },
    duration: { type: String, enum: ['1_month', '3_months', 'till_marriage'] },
    startedAt: { type: Date },
    expiresAt: { type: Date }, // stays null for till_marriage (never expires automatically)
    isActive: { type: Boolean, default: false }
  },
  { timestamps: true }
);

const Membership = mongoose.model('Membership', membershipSchema);
module.exports = Membership;
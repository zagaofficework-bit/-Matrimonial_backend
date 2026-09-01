const mongoose = require('mongoose');

const { Schema } = mongoose;

// User ki current/active membership - alag model rakha hai (User model ko
// heavy nahi karna, aur history/expiry logic yahan isolate rehta hai)
const membershipSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    plan: { type: Schema.Types.ObjectId, ref: 'Plan' },
    duration: { type: String, enum: ['1_month', '3_months', 'till_marriage'] },
    startedAt: { type: Date },
    expiresAt: { type: Date }, // till_marriage ke liye null rahega (never expires automatically)
    isActive: { type: Boolean, default: false }
  },
  { timestamps: true }
);

const Membership = mongoose.model('Membership', membershipSchema);
module.exports = Membership;

const mongoose = require('mongoose');

const { Schema } = mongoose;

// Har membership payment attempt (order create se lekar success/failed tak)
// - ye hi Revenue Analytics aur Transaction Logs ka data source hai
const transactionSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    plan: { type: Schema.Types.ObjectId, ref: 'Plan', required: true },
    planSlug: { type: String, required: true },
    duration: { type: String, enum: ['1_month', '3_months', 'till_marriage'], required: true },
    amount: { type: Number, required: true }, // paise
    currency: { type: String, default: 'INR' },

    status: {
      type: String,
      enum: ['created', 'paid', 'failed'],
      default: 'created',
      index: true
    },

    razorpayOrderId: { type: String, index: true },
    razorpayPaymentId: { type: String },
    failureReason: { type: String }
  },
  { timestamps: true }
);

transactionSchema.index({ createdAt: -1 });

const Transaction = mongoose.model('Transaction', transactionSchema);
module.exports = Transaction;

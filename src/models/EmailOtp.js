const mongoose = require('mongoose');

const emailOtpSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      index: true
    },

    phone: {
      type: String,
      required: true,
      trim: true
    },

    otpHash: {
      type: String,
      required: true
    },

    verificationTokenHash: {
      type: String,
      default: null
    },

    expiresAt: {
      type: Date,
      required: true
    },

    verified: {
      type: Boolean,
      default: false
    },

    attempts: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

emailOtpSchema.index(
  { expiresAt: 1 },
  { expireAfterSeconds: 0 }
);

const EmailOtp = mongoose.model('EmailOtp', emailOtpSchema);

module.exports = EmailOtp;
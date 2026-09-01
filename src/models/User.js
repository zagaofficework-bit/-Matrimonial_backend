const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const { Schema } = mongoose;

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    gender: { type: String, enum: ['male', 'female', 'other'], required: true },
    dob: { type: Date, required: true },

    phone: { type: String, required: true, unique: true },
    email: { type: String, unique: true, sparse: true },

    passwordHash: { type: String, required: true, select: false },

    profileType: {
      type: String,
      enum: ['self', 'parent', 'sibling', 'relative', 'friend'],
      required: true
    },
    role: {
      type: String,
      enum: ['member', 'moderator', 'admin', 'super_admin'],
      default: 'member'
    },
    status: {
      type: String,
      enum: ['incomplete', 'pending_approval', 'active', 'suspended', 'deleted'],
      default: 'incomplete'
    },

    isPhoneVerified: { type: Boolean, default: false },
    isBlocked: { type: Boolean, default: false },

    // Multi-Admin RBAC: role decides the broad bucket, permissions give
    // fine-grained control within 'admin'/'moderator' roles.
    // super_admin always has every permission regardless of this array.
    permissions: {
      type: [String],
      enum: [
        'users:manage',
        'content:moderate',
        'reports:manage',
        'finance:manage',
        'staff:manage',
        'audit:view'
      ],
      default: []
    },

    // Forgot-password email flow ke liye - raw token kabhi save nahi hota,
    // sirf sha256 hash (token.service.js ka hashToken) + expiry save hoti hai.
    resetPasswordToken: { type: String, select: false },
    resetPasswordExpires: { type: Date, select: false }
  },
  { timestamps: true }
);

userSchema.pre('save', async function () {
  if (!this.isModified('passwordHash')) return;
  const salt = await bcrypt.genSalt(10);
  this.passwordHash = await bcrypt.hash(this.passwordHash, salt);
});

userSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.passwordHash);
};

const User = mongoose.model('User', userSchema);
module.exports = User;
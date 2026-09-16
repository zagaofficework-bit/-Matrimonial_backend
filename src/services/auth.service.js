const crypto = require('crypto');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const tokenService = require('./token.service');
const emailService = require('./email.service');
const env = require('../config/env');
const { verifyFirebaseToken, normalizePhone } = require('./firebaseAuth.service');

const RESET_TOKEN_TTL_MS = 30 * 60 * 1000; // 30 minutes

// REGISTER
async function registerUser(payload) {
  const { name, gender, dob, phone, email, password, profileType, city, firebaseIdToken } = payload;

  // NAYA: Pehle Firebase se phone verify karo
  const { phoneNumber: verifiedPhone } = await verifyFirebaseToken(firebaseIdToken);

  // NAYA: Confirm karo jo number verify hua, wahi register ho raha hai
  if (normalizePhone(verifiedPhone) !== normalizePhone(phone)) {
    throw new ApiError(400, 'Verified number and registration number do not match.', 'PHONE_MISMATCH');
  }

  const existing = await User.findOne({ $or: [{ phone }, ...(email ? [{ email }] : [])] });
  if (existing) {
    throw new ApiError(409, 'A user with this phone number or email already exists.', 'USER_ALREADY_EXISTS');
  }

  const user = await User.create({
    name,
    gender,
    dob,
    phone,
    email,
    passwordHash: password, // User model ka pre-save hook isko hash kar dega
    profileType,
    city,
    status: 'incomplete',
    isPhoneVerified: true // NAYA: Firebase se verify ho chuka hai
  });

  const tokens = await tokenService.issueTokenPair(user);

  return { user: user.toSafeObject ? user.toSafeObject() : user, tokens };
}

// LOGIN
async function login(identifier, password) {
  const isEmail = identifier.includes('@');
  const query = isEmail ? { email: identifier.toLowerCase() } : { phone: identifier };

  const user = await User.findOne(query).select('+passwordHash');
  if (!user) {
    throw new ApiError(401, 'Invalid phone/email or password.', 'INVALID_CREDENTIALS');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid phone/email or password.', 'INVALID_CREDENTIALS');
  }

  if (user.status === 'suspended') {
    throw new ApiError(403, 'This account is suspended. Please contact support.', 'ACCOUNT_SUSPENDED');
  }

  if (user.status === 'deleted') {
    throw new ApiError(403, 'This account does not exist.', 'ACCOUNT_DELETED');
  }

  if (user.isBlocked) {
    throw new ApiError(403, 'This account is blocked.', 'ACCOUNT_BLOCKED');
  }

  const tokens = await tokenService.issueTokenPair(user);

  return { user, tokens };
}

// FORGOT PASSWORD (phone-based, no verification) - existing, admin/legacy use ke liye rakha hai
async function resetPassword(phone, newPassword) {
  const user = await User.findOne({ phone });
  if (!user) {
    throw new ApiError(404, 'User not found.', 'USER_NOT_FOUND');
  }

  user.passwordHash = newPassword; // pre-save hook isko hash kar dega
  await user.save();

  return true;
}

// FORGOT PASSWORD - EMAIL LINK FLOW
async function forgotPassword(email) {
  const user = await User.findOne({ email: email.toLowerCase() });

  if (!user) return;

  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = tokenService.hashToken(rawToken);
  const expiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MS);

  user.resetPasswordToken = tokenHash;
  user.resetPasswordExpires = expiresAt;
  await user.save();

  const resetLink = `${env.clientUrl}/reset-password/${rawToken}`;
  await emailService.sendEmail(
    user.email,
    'Password Reset -Matrimony',
    `Click on the link to reset your password (valid for 30 minutes): ${resetLink}`
  );
}

async function resetPasswordWithToken(rawToken, newPassword) {
  const tokenHash = tokenService.hashToken(rawToken);

  const user = await User.findOne({
    resetPasswordToken: tokenHash,
    resetPasswordExpires: { $gt: new Date() }
  }).select('+resetPasswordToken +resetPasswordExpires +passwordHash');

  if (!user) {
    throw new ApiError(400, 'Invalid or expired reset token.', 'INVALID_RESET_TOKEN');
  }

  user.passwordHash = newPassword;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();

  return true;
}

module.exports = { registerUser, login, resetPassword, forgotPassword, resetPasswordWithToken };
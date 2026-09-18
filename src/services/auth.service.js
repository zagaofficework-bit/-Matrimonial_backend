const crypto = require('crypto');

const User = require('../models/User');
const EmailOtp = require('../models/EmailOtp');

const ApiError = require('../utils/ApiError');
const tokenService = require('./token.service');
const emailService = require('./email.service');
const emailOtpService = require('./emailOtp.service');
const env = require('../config/env');

const RESET_TOKEN_TTL_MS = 30 * 60 * 1000; // 30 minutes;


// ======================================================
// SEND EMAIL OTP
// ======================================================

async function sendEmailOtp(email, name, phone) {
  email = email.toLowerCase().trim();
  phone = phone.trim();

  // Check if this email or phone is already registered
  const existing = await User.findOne({
    $or: [
      { phone },
      { email }
    ]
  });

  if (existing) {
    throw new ApiError(
      409,
      'A user with this phone number or email already exists.',
      'USER_ALREADY_EXISTS'
    );
  }

  // Send OTP through EmailJS
  const result = await emailOtpService.sendEmailOtp(
    email,
    name,
    phone
  );

  return result;
}


// ======================================================
// VERIFY EMAIL OTP
// ======================================================

async function verifyEmailOtp(email, phone, otp) {
  email = email.toLowerCase().trim();
  phone = phone.trim();

  const result = await emailOtpService.verifyEmailOtp(
    email,
    phone,
    otp
  );

  return result;
}


// ======================================================
// REGISTER
// ======================================================

async function registerUser(payload) {
  const {
    name,
    gender,
    dob,
    phone,
    email,
    password,
    profileType,
    city,
    emailVerificationToken
  } = payload;

  const normalizedEmail = email.toLowerCase().trim();
  const normalizedPhone = phone.trim();

  // ------------------------------------------------------
  // Check Email Verification
  // ------------------------------------------------------

  if (!emailVerificationToken) {
    throw new ApiError(
      400,
      'Please verify your email with OTP before registration.',
      'EMAIL_NOT_VERIFIED'
    );
  }

  // Hash the verification token
  const verificationTokenHash =
    crypto
      .createHash('sha256')
      .update(emailVerificationToken)
      .digest('hex');

  // Find verified OTP record
  const otpRecord = await EmailOtp.findOne({
    email: normalizedEmail,
    phone: normalizedPhone,
    verificationTokenHash,
    verified: true,
    expiresAt: {
      $gt: new Date()
    }
  });

  if (!otpRecord) {
    throw new ApiError(
      400,
      'Email verification is invalid or expired. Please verify your email again.',
      'INVALID_EMAIL_VERIFICATION'
    );
  }

  // ------------------------------------------------------
  // Check if phone/email already exists
  // ------------------------------------------------------

  const existing = await User.findOne({
    $or: [
      { phone: normalizedPhone },
      { email: normalizedEmail }
    ]
  });

  if (existing) {
    throw new ApiError(
      409,
      'A user with this phone number or email already exists.',
      'USER_ALREADY_EXISTS'
    );
  }

  // ------------------------------------------------------
  // Create User
  // ------------------------------------------------------

  const user = await User.create({
    name,
    gender,
    dob,
    phone: normalizedPhone,
    email: normalizedEmail,
    passwordHash: password,
    profileType,
    city,
    status: 'incomplete',

    // Firebase phone verification is no longer used
    isPhoneVerified: false
  });

  // ------------------------------------------------------
  // Make verification token unusable after registration
  // ------------------------------------------------------

  otpRecord.verificationTokenHash = null;

  await otpRecord.save();

  // ------------------------------------------------------
  // Issue Login Tokens
  // ------------------------------------------------------

  const tokens = await tokenService.issueTokenPair(user);

  return {
    user: user.toSafeObject
      ? user.toSafeObject()
      : user,

    tokens
  };
}


// ======================================================
// LOGIN
// ======================================================

async function login(identifier, password) {
  const isEmail = identifier.includes('@');

  const query = isEmail
    ? {
        email: identifier.toLowerCase()
      }
    : {
        phone: identifier
      };

  const user = await User.findOne(query)
    .select('+passwordHash');

  if (!user) {
    throw new ApiError(
      401,
      'Invalid phone/email or password.',
      'INVALID_CREDENTIALS'
    );
  }

  const isMatch =
    await user.comparePassword(password);

  if (!isMatch) {
    throw new ApiError(
      401,
      'Invalid phone/email or password.',
      'INVALID_CREDENTIALS'
    );
  }

  if (user.status === 'suspended') {
    throw new ApiError(
      403,
      'This account is suspended. Please contact support.',
      'ACCOUNT_SUSPENDED'
    );
  }

  if (user.status === 'deleted') {
    throw new ApiError(
      403,
      'This account does not exist.',
      'ACCOUNT_DELETED'
    );
  }

  if (user.isBlocked) {
    throw new ApiError(
      403,
      'This account is blocked.',
      'ACCOUNT_BLOCKED'
    );
  }

  const tokens =
    await tokenService.issueTokenPair(user);

  return {
    user,
    tokens
  };
}


// ======================================================
// FORGOT PASSWORD - PHONE BASED
// ======================================================

async function resetPassword(phone, newPassword) {
  const user = await User.findOne({ phone });

  if (!user) {
    throw new ApiError(
      404,
      'User not found.',
      'USER_NOT_FOUND'
    );
  }

  user.passwordHash = newPassword;

  await user.save();

  return true;
}


// ======================================================
// FORGOT PASSWORD - EMAIL LINK FLOW
// ======================================================

async function forgotPassword(email) {
  const user = await User.findOne({
    email: email.toLowerCase()
  });

  // Security: don't reveal whether email exists
  if (!user) return;

  const rawToken =
    crypto.randomBytes(32).toString('hex');

  const tokenHash =
    tokenService.hashToken(rawToken);

  const expiresAt =
    new Date(Date.now() + RESET_TOKEN_TTL_MS);

  user.resetPasswordToken = tokenHash;
  user.resetPasswordExpires = expiresAt;

  await user.save();

  const resetLink =
    `${env.clientUrl}/reset-password/${rawToken}`;

  await emailService.sendEmail(
    user.email,
    'Password Reset - Matrimony',
    `Click on the link to reset your password (valid for 30 minutes): ${resetLink}`
  );
}


// ======================================================
// RESET PASSWORD USING EMAIL TOKEN
// ======================================================

async function resetPasswordWithToken(
  rawToken,
  newPassword
) {
  const tokenHash =
    tokenService.hashToken(rawToken);

  const user = await User.findOne({
    resetPasswordToken: tokenHash,
    resetPasswordExpires: {
      $gt: new Date()
    }
  }).select(
    '+resetPasswordToken +resetPasswordExpires +passwordHash'
  );

  if (!user) {
    throw new ApiError(
      400,
      'Invalid or expired reset token.',
      'INVALID_RESET_TOKEN'
    );
  }

  user.passwordHash = newPassword;

  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;

  await user.save();

  return true;
}


// ======================================================
// EXPORT
// ======================================================

module.exports = {
  registerUser,
  sendEmailOtp,
  verifyEmailOtp,
  login,
  resetPassword,
  forgotPassword,
  resetPasswordWithToken
};
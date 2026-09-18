const crypto = require('crypto');

const EmailOtp = require('../models/EmailOtp');

const emailjs = require('@emailjs/nodejs');

const env = require('../config/env');


// ========================================
// Generate 6 Digit OTP
// ========================================

function generateOtp() {
  return crypto
    .randomInt(100000, 1000000)
    .toString();
}


// ========================================
// Hash OTP
// ========================================

function hashValue(value) {
  return crypto
    .createHash('sha256')
    .update(value)
    .digest('hex');
}


// ========================================
// Generate Verification Token
// ========================================

function generateVerificationToken() {
  return crypto.randomBytes(32).toString('hex');
}


// ========================================
// Send Email OTP
// ========================================

async function sendEmailOtp(email, name, phone) {
  email = email.toLowerCase().trim();
  phone = phone.trim();

  // Delete old OTPs for this email
  await EmailOtp.deleteMany({
    email,
    verified: false
  });

  // Generate OTP
  const otp = generateOtp();

  // Hash OTP before saving
  const otpHash = hashValue(otp);

  // OTP valid for 10 minutes
  const expiresAt = new Date(
    Date.now() + 10 * 60 * 1000
  );

  // Save OTP in MongoDB
  await EmailOtp.create({
    email,
    phone,
    otpHash,
    expiresAt,
    verified: false,
    attempts: 0
  });


  // ========================================
  // EmailJS
  // ========================================

  const templateParams = {
    to_email: email,
    name: name,
    otp: otp
  };

  await emailjs.send(
    env.emailjs.serviceId,
    env.emailjs.templateId,
    templateParams,
    {
      publicKey: env.emailjs.publicKey,
      privateKey: env.emailjs.privateKey
    }
  );

  return {
    email,
    expiresIn: 600
  };
}


// ========================================
// Verify Email OTP
// ========================================

async function verifyEmailOtp(email, phone, otp) {
  email = email.toLowerCase().trim();
  phone = phone.trim();
  otp = otp.toString().trim();


  // Find latest OTP
  const otpRecord = await EmailOtp.findOne({
    email,
    phone,
    verified: false
  }).sort({
    createdAt: -1
  });


  if (!otpRecord) {
    throw new Error(
      'OTP not found. Please request a new OTP.'
    );
  }


  // Check expiration
  if (otpRecord.expiresAt < new Date()) {
    await EmailOtp.deleteOne({
      _id: otpRecord._id
    });

    throw new Error(
      'OTP has expired. Please request a new OTP.'
    );
  }


  // Maximum attempts
  if (otpRecord.attempts >= 5) {
    throw new Error(
      'Too many incorrect attempts. Please request a new OTP.'
    );
  }


  // Hash entered OTP
  const enteredOtpHash = hashValue(otp);


  // Compare OTP
  if (enteredOtpHash !== otpRecord.otpHash) {
    otpRecord.attempts += 1;

    await otpRecord.save();

    throw new Error(
      'Invalid OTP. Please enter the correct OTP.'
    );
  }


  // ========================================
  // OTP verified
  // ========================================

  const verificationToken =
    generateVerificationToken();

  const verificationTokenHash =
    hashValue(verificationToken);


  otpRecord.verified = true;
  otpRecord.verificationTokenHash =
    verificationTokenHash;

  await otpRecord.save();


  return {
    email,
    phone,
    emailVerificationToken: verificationToken
  };
}


module.exports = {
  sendEmailOtp,
  verifyEmailOtp
};
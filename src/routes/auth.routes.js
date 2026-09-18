const express = require('express');

const controller = require('../controllers/auth.controller');

const validate = require('../middlewares/validate');

const {
  registerSchema,
  loginSchema,
  resetPasswordSchema,
  forgotPasswordSchema,
  resetPasswordWithTokenSchema
} = require('../validators/auth.validator');

const router = express.Router();


// ========================================
// Registration
// ========================================

// Send Email OTP
router.post(
  '/send-email-otp',
  controller.sendEmailOtp
);

// Verify Email OTP
router.post(
  '/verify-email-otp',
  controller.verifyEmailOtp
);

// Register user
router.post(
  '/register',
  validate(registerSchema),
  controller.register
);


// ========================================
// Login
// ========================================

router.post(
  '/login',
  validate(loginSchema),
  controller.login
);


// ========================================
// Password Reset
// ========================================

// Legacy phone-based password reset
router.post(
  '/reset-password',
  validate(resetPasswordSchema),
  controller.resetPassword
);

// Forgot password - email
router.post(
  '/forgot-password',
  validate(forgotPasswordSchema),
  controller.forgotPassword
);

// Reset password using email token
router.post(
  '/reset-password/:token',
  validate(resetPasswordWithTokenSchema),
  controller.resetPasswordWithToken
);


module.exports = router;
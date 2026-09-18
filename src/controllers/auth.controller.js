const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/ApiResponse');
const authService = require('../services/auth.service');

// Register user
const register = asyncHandler(async (req, res) => {
  const result = await authService.registerUser(req.body);

  return sendSuccess(
    res,
    201,
    'Registration successful.',
    result
  );
});

// Login
const login = asyncHandler(async (req, res) => {
  const { identifier, password } = req.body;

  const result = await authService.login(identifier, password);

  return sendSuccess(
    res,
    200,
    'Login successful.',
    result
  );
});

// Send Email OTP
const sendEmailOtp = asyncHandler(async (req, res) => {
  const { email, name, phone } = req.body;

  await authService.sendEmailOtp(email, name, phone);

  return sendSuccess(
    res,
    200,
    'OTP sent successfully to your email.',
    {}
  );
});

// Verify Email OTP
const verifyEmailOtp = asyncHandler(async (req, res) => {
  const { email, phone, otp } = req.body;

  const result = await authService.verifyEmailOtp(
    email,
    phone,
    otp
  );

  return sendSuccess(
    res,
    200,
    'Email verified successfully.',
    result
  );
});

// Legacy phone-based password reset
const resetPassword = asyncHandler(async (req, res) => {
  const { phone, newPassword } = req.body;

  await authService.resetPassword(phone, newPassword);

  return sendSuccess(
    res,
    200,
    'Password reset successful. Please log in with your new password.',
    {}
  );
});

// Forgot password - send reset link by email
const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;

  await authService.forgotPassword(email);

  return sendSuccess(
    res,
    200,
    'If an account exists with this email, a password reset link has been sent.',
    {}
  );
});

// Reset password using email token
const resetPasswordWithToken = asyncHandler(async (req, res) => {
  const { token } = req.params;
  const { newPassword } = req.body;

  await authService.resetPasswordWithToken(
    token,
    newPassword
  );

  return sendSuccess(
    res,
    200,
    'Password reset successful. Please log in with your new password.',
    {}
  );
});

module.exports = {
  register,
  login,
  sendEmailOtp,
  verifyEmailOtp,
  resetPassword,
  forgotPassword,
  resetPasswordWithToken
};
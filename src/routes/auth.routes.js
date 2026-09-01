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

router.post('/register', validate(registerSchema), controller.register);
router.post('/login', validate(loginSchema), controller.login);
router.post('/reset-password', validate(resetPasswordSchema), controller.resetPassword);

router.post('/forgot-password', validate(forgotPasswordSchema), controller.forgotPassword);
router.post(
  '/reset-password/:token',
  validate(resetPasswordWithTokenSchema),
  controller.resetPasswordWithToken
);

module.exports = router;
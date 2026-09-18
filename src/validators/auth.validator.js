const Joi = require('joi');

const phone = Joi.string()
  .pattern(/^\+?[0-9]{10,15}$/)
  .required()
  .messages({
    'string.pattern.base': 'Phone number must be 10-15 digits.',
    'any.required': 'Phone number is required.'
  });

const password = Joi.string()
  .min(8)
  .max(128)
  .required()
  .messages({
    'string.min': 'Password must be at least 8 characters long.',
    'string.max': 'Password must not exceed 128 characters.',
    'any.required': 'Password is required.'
  });

const registerSchema = Joi.object({
  name: Joi.string()
    .min(2)
    .max(100)
    .required()
    .messages({
      'string.min': 'Name must be at least 2 characters long.',
      'string.max': 'Name must not exceed 100 characters.',
      'any.required': 'Name is required.'
    }),

  gender: Joi.string()
    .valid('male', 'female', 'other')
    .required()
    .messages({
      'any.only': 'Gender must be male, female, or other.',
      'any.required': 'Gender is required.'
    }),

  dob: Joi.date()
    .max('now')
    .required()
    .messages({
      'date.max': 'Date of birth cannot be in the future.',
      'any.required': 'Date of birth is required.'
    }),

  phone,

  // Email is now REQUIRED because OTP will be sent to email
  email: Joi.string()
    .email()
    .required()
    .messages({
      'string.email': 'Please enter a valid email address.',
      'any.required': 'Email address is required.'
    }),

  password,

  profileType: Joi.string()
    .valid('self', 'parent', 'sibling', 'relative', 'friend')
    .required()
    .messages({
      'any.only':
        'Profile type must be self, parent, sibling, relative, or friend.',
      'any.required': 'Profile type is required.'
    }),

  city: Joi.string()
    .max(100)
    .optional()
    .messages({
      'string.max': 'City must not exceed 100 characters.'
    }),

  // Firebase token REMOVED
  // Email OTP verification token will be required instead
  emailVerificationToken: Joi.string()
    .required()
    .messages({
      'any.required': 'Email verification is required.'
    })
});

const loginSchema = Joi.object({
  identifier: Joi.string()
    .required()
    .messages({
      'any.required': 'Email or phone number is required.'
    }),

  password: Joi.string()
    .required()
    .messages({
      'any.required': 'Password is required.'
    })
});

const resetPasswordSchema = Joi.object({
  phone,
  newPassword: password
});

const forgotPasswordSchema = Joi.object({
  email: Joi.string()
    .email()
    .required()
    .messages({
      'string.email': 'Please enter a valid email address.',
      'any.required': 'Email address is required.'
    })
});

const resetPasswordWithTokenSchema = Joi.object({
  newPassword: password
});

module.exports = {
  registerSchema,
  loginSchema,
  resetPasswordSchema,
  forgotPasswordSchema,
  resetPasswordWithTokenSchema
};
const Joi = require('joi');

const createReportSchema = Joi.object({
  reason: Joi.string()
    .valid('fake_profile', 'inappropriate_content', 'harassment', 'spam', 'other')
    .required(),
  description: Joi.string().max(1000).allow('').optional()
});

const reportedUserParamSchema = Joi.object({
  userId: Joi.string()
    .pattern(/^[0-9a-fA-F]{24}$/)
    .required()
    .messages({ 'string.pattern.base': 'Invalid user ID format' })
});

module.exports = { createReportSchema, reportedUserParamSchema };
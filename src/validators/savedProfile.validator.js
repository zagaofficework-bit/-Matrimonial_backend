const Joi = require('joi');

const profileIdParamSchema = Joi.object({
  profileId: Joi.string()
    .pattern(/^[0-9a-fA-F]{24}$/)
    .required()
    .messages({ 'string.pattern.base': 'Invalid profile ID format' })
});

module.exports = { profileIdParamSchema };

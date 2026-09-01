const Joi = require('joi');

const storyIdSchema = Joi.object({
  id: Joi.string()
    .pattern(/^[0-9a-fA-F]{24}$/)
    .required()
    .messages({ 'string.pattern.base': 'Invalid story ID format' })
});

const userIdSchema = Joi.object({
  userId: Joi.string()
    .pattern(/^[0-9a-fA-F]{24}$/)
    .required()
    .messages({ 'string.pattern.base': 'Invalid user ID format' })
});

const listQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(50).default(9)
});

// multer se pehle text fields aa chuke hote hain req.body me, isliye ye
// schema normal body validate ki tarah hi kaam karta hai.
const createStorySchema = Joi.object({
  coupleNames: Joi.string().trim().min(2).max(120).required(),
  story: Joi.string().trim().min(10).max(3000).required(),
  storyDate: Joi.date().max('now').required(),
  partnerEmail: Joi.string().trim().email().allow('', null)
});

const updateStorySchema = Joi.object({
  coupleNames: Joi.string().trim().min(2).max(120),
  story: Joi.string().trim().min(10).max(3000),
  storyDate: Joi.date().max('now'),
  partnerEmail: Joi.string().trim().email().allow('', null)
});

module.exports = {
  storyIdSchema,
  userIdSchema,
  listQuerySchema,
  createStorySchema,
  updateStorySchema
};

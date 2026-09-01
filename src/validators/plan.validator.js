const Joi = require('joi');

const durationAmountSchema = Joi.object({
  '1_month': Joi.number().min(0),
  '3_months': Joi.number().min(0),
  till_marriage: Joi.number().min(0)
});

const createPlanSchema = Joi.object({
  slug: Joi.string().lowercase().trim().pattern(/^[a-z0-9_]+$/).required(),
  name: Joi.string().trim().required(),
  topSeller: Joi.boolean().default(false),
  sortOrder: Joi.number().default(0),
  isActive: Joi.boolean().default(true),
  pricing: durationAmountSchema.required(),
  features: Joi.object({
    contactSharing: Joi.boolean(),
    engagePlus: Joi.boolean(),
    goldBadge: Joi.boolean(),
    contactDetails: durationAmountSchema,
    superInterest: durationAmountSchema,
    spotlights: durationAmountSchema
  }).required()
});

const updatePlanSchema = Joi.object({
  name: Joi.string().trim(),
  topSeller: Joi.boolean(),
  sortOrder: Joi.number(),
  isActive: Joi.boolean(),
  pricing: durationAmountSchema,
  features: Joi.object({
    contactSharing: Joi.boolean(),
    engagePlus: Joi.boolean(),
    goldBadge: Joi.boolean(),
    contactDetails: durationAmountSchema,
    superInterest: durationAmountSchema,
    spotlights: durationAmountSchema
  })
}).min(1);

const planIdParamSchema = Joi.object({
  id: Joi.string().pattern(/^[0-9a-fA-F]{24}$/).required().messages({ 'string.pattern.base': 'Invalid ID format' })
});

module.exports = { createPlanSchema, updatePlanSchema, planIdParamSchema };

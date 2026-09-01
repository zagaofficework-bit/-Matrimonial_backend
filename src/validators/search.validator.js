const Joi = require("joi");

const MARITAL_STATUS_VALUES = ["never_married", "divorced", "widowed", "awaiting_divorce"];

// Ab ye fields multi-select se comma-separated string aa sakte hain
// (e.g. "never_married,divorced"). Joi.string().valid(...) sirf single
// value allow karta hai, isliye custom validation likha jo comma-list ke
// har part ko allowed values ke against check karta hai.
function commaSeparatedEnum(allowedValues) {
  return Joi.string().custom((value, helpers) => {
    const parts = value
      .split(",")
      .map((v) => v.trim())
      .filter(Boolean);

    const invalid = parts.filter((v) => !allowedValues.includes(v));
    if (invalid.length > 0) {
      return helpers.error("any.invalid");
    }
    return value;
  }).messages({
    "any.invalid": `must only contain: ${allowedValues.join(", ")}`
  });
}

const searchSchema = Joi.object({
  // Age
  ageMin: Joi.number()
    .integer()
    .min(18)
    .max(100)
    .optional(),

  ageMax: Joi.number()
    .integer()
    .min(18)
    .max(100)
    .optional(),

  // Height
  heightMin: Joi.number()
    .min(100)
    .max(250)
    .optional(),

  heightMax: Joi.number()
    .min(100)
    .max(250)
    .optional(),

  // Religion & Community
  // max() bada rakha kyunki ab ye multi-select comma list ho sakti hai
  // (e.g. "Hindu,Sikh,Jain")
  religion: Joi.string()
    .trim()
    .max(300)
    .optional(),

  caste: Joi.string()
    .trim()
    .max(300)
    .optional(),

  motherTongue: Joi.string()
    .trim()
    .max(300)
    .optional(),

  // Education & Career
  education: Joi.string()
    .trim()
    .max(300)
    .optional(),

  occupation: Joi.string()
    .trim()
    .max(300)
    .optional(),

  // Income
  incomeMin: Joi.number()
    .min(0)
    .optional(),

  incomeMax: Joi.number()
    .min(0)
    .optional(),

  // Location
  city: Joi.string()
    .trim()
    .max(100)
    .optional(),

  state: Joi.string()
    .trim()
    .max(300)
    .optional(),

  country: Joi.string()
    .trim()
    .max(100)
    .optional(),

  // Marital Status - ab multi-select, isliye comma-list validation
  maritalStatus: commaSeparatedEnum(MARITAL_STATUS_VALUES).optional(),

  // Gender - single value hi rehta hai
  gender: Joi.string()
    .valid("male", "female", "other")
    .optional(),

  // Pagination
  page: Joi.number()
    .integer()
    .min(1)
    .default(1),

  limit: Joi.number()
    .integer()
    .min(1)
    .max(50)
    .default(10)
});

module.exports = {
  searchSchema
};
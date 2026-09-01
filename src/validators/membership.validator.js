const Joi = require('joi');

const createOrderSchema = Joi.object({
  planId: Joi.string().required(),
  duration: Joi.string().valid('1_month', '3_months', 'till_marriage').required()
});

const verifyPaymentSchema = Joi.object({
  razorpayOrderId: Joi.string().required(),
  razorpayPaymentId: Joi.string().required(),
  razorpaySignature: Joi.string().required()
});

module.exports = { createOrderSchema, verifyPaymentSchema };

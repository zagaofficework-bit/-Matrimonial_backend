const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/ApiResponse');
const planService = require('../services/plan.service');
const membershipService = require('../services/membership.service');

const getPlans = asyncHandler(async (req, res) => {
  const data = await planService.getPublicPlans();
  return sendSuccess(res, 200, 'Plans mil gaye.', data);
});

const getStatus = asyncHandler(async (req, res) => {
  const membership = await membershipService.getStatus(req.user._id);
  return sendSuccess(res, 200, 'Membership status mil gaya.', { membership });
});

const createOrder = asyncHandler(async (req, res) => {
  const { planId, duration } = req.body;
  const order = await membershipService.createOrder(req.user._id, planId, duration);
  return sendSuccess(res, 201, 'Order ban gaya.', { order });
});

const verifyPayment = asyncHandler(async (req, res) => {
  const membership = await membershipService.verifyPayment(req.user._id, req.body);
  return sendSuccess(res, 200, 'Payment verify ho gaya.', { membership });
});

module.exports = { getPlans, getStatus, createOrder, verifyPayment };

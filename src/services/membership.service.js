const Membership = require('../models/Membership');
const Transaction = require('../models/Transaction');
const Plan = require('../models/Plan');
const ApiError = require('../utils/ApiError');
const env = require('../config/env');
const razorpay = require('./razorpay.service');

const DURATION_MS = {
  '1_month': 30 * 24 * 60 * 60 * 1000,
  '3_months': 90 * 24 * 60 * 60 * 1000
  // till_marriage: no auto-expiry
};

async function getStatus(userId) {
  const membership = await Membership.findOne({ user: userId }).populate('plan', 'slug name');
  if (!membership || !membership.plan) {
    return { plan: null, isActive: false, expiresAt: null };
  }

  // Auto-expire on read for 1_month/3_months plans
  if (membership.isActive && membership.expiresAt && membership.expiresAt < new Date()) {
    membership.isActive = false;
    await membership.save();
  }

  return {
    plan: membership.plan.slug,
    isActive: membership.isActive,
    expiresAt: membership.expiresAt,
    duration: membership.duration
  };
}

// "Get <plan> now" click -> Razorpay order
async function createOrder(userId, planSlug, duration) {
  const plan = await Plan.findOne({ slug: planSlug, isActive: true });
  if (!plan) throw new ApiError(404, 'Plan nahi mila.', 'PLAN_NOT_FOUND');

  const amount = plan.pricing?.[duration];
  if (!amount) throw new ApiError(400, 'Is duration ke liye pricing set nahi hai.', 'INVALID_DURATION');

  const transaction = await Transaction.create({
    user: userId,
    plan: plan._id,
    planSlug: plan.slug,
    duration,
    amount,
    currency: 'INR',
    status: 'created'
  });

  const razorpayOrder = await razorpay.createOrder(amount, 'INR', transaction._id.toString());

  transaction.razorpayOrderId = razorpayOrder.id;
  await transaction.save();

  return {
    orderId: razorpayOrder.id,
    amount,
    currency: 'INR',
    keyId: env.razorpay.keyId,
    plan: plan.name,
    duration
  };
}

// Razorpay checkout success handler -> verify signature, activate membership
async function verifyPayment(userId, { razorpayOrderId, razorpayPaymentId, razorpaySignature }) {
  const transaction = await Transaction.findOne({ razorpayOrderId, user: userId }).populate('plan');
  if (!transaction) throw new ApiError(404, 'Transaction nahi mili.', 'TRANSACTION_NOT_FOUND');

  const isValid = razorpay.verifySignature(razorpayOrderId, razorpayPaymentId, razorpaySignature);
  if (!isValid) {
    transaction.status = 'failed';
    transaction.failureReason = 'Signature mismatch';
    await transaction.save();
    throw new ApiError(400, 'Payment verify nahi ho paya.', 'PAYMENT_VERIFICATION_FAILED');
  }

  transaction.status = 'paid';
  transaction.razorpayPaymentId = razorpayPaymentId;
  await transaction.save();

  const startedAt = new Date();
  const durationMs = DURATION_MS[transaction.duration];
  const expiresAt = durationMs ? new Date(startedAt.getTime() + durationMs) : null;

  const membership = await Membership.findOneAndUpdate(
    { user: userId },
    {
      user: userId,
      plan: transaction.plan._id,
      duration: transaction.duration,
      startedAt,
      expiresAt,
      isActive: true
    },
    { upsert: true, new: true }
  ).populate('plan', 'slug name');

  return { plan: membership.plan.slug, isActive: true, expiresAt: membership.expiresAt, duration: membership.duration };
}

module.exports = { getStatus, createOrder, verifyPayment };

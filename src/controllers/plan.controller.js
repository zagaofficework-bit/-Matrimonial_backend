const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/ApiResponse');
const planService = require('../services/plan.service');
const auditLogService = require('../services/auditLog.service');

const listPlans = asyncHandler(async (req, res) => {
  const plans = await planService.listPlansAdmin();
  return sendSuccess(res, 200, 'Plans mil gaye.', { plans });
});

const createPlan = asyncHandler(async (req, res) => {
  const plan = await planService.createPlan(req.body);
  await auditLogService.logAction(req.user._id, 'create_plan', 'Plan', plan._id, { slug: plan.slug });
  return sendSuccess(res, 201, 'Plan ban gaya.', { plan });
});

const updatePlan = asyncHandler(async (req, res) => {
  const plan = await planService.updatePlan(req.params.id, req.body);
  await auditLogService.logAction(req.user._id, 'update_plan', 'Plan', plan._id, req.body);
  return sendSuccess(res, 200, 'Plan update ho gaya.', { plan });
});

const togglePlanActive = asyncHandler(async (req, res) => {
  const plan = await planService.togglePlanActive(req.params.id);
  await auditLogService.logAction(req.user._id, 'toggle_plan_active', 'Plan', plan._id, { isActive: plan.isActive });
  return sendSuccess(res, 200, 'Plan status change ho gaya.', { plan });
});

const deletePlan = asyncHandler(async (req, res) => {
  const plan = await planService.deletePlan(req.params.id);
  await auditLogService.logAction(req.user._id, 'delete_plan', 'Plan', plan._id, { slug: plan.slug });
  return sendSuccess(res, 200, 'Plan delete ho gaya.', { plan });
});

const seedDefaultPlans = asyncHandler(async (req, res) => {
  const plans = await planService.seedDefaultPlans();
  await auditLogService.logAction(req.user._id, 'seed_default_plans', 'Plan', null, { count: plans.length });
  return sendSuccess(res, 201, 'Default plans seed ho gaye.', { plans });
});

module.exports = { listPlans, createPlan, updatePlan, togglePlanActive, deletePlan, seedDefaultPlans };

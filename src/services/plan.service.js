const Plan = require('../models/Plan');
const ApiError = require('../utils/ApiError');

const DURATION_LABELS = {
  '1_month': { label: '1 Month' },
  '3_months': { label: '3 Months' },
  till_marriage: { label: 'Till Marriage' }
};

// PUBLIC: Membership.jsx ke liye - { plans: [...], durations: {...} }
async function getPublicPlans() {
  const plans = await Plan.find({ isActive: true }).sort({ sortOrder: 1, createdAt: 1 });
  return {
    plans: plans.map((p) => ({
      id: p.slug,
      name: p.name,
      topSeller: p.topSeller,
      pricing: p.pricing,
      features: p.features
    })),
    durations: DURATION_LABELS
  };
}

// ADMIN: saare plans (active + inactive)
async function listPlansAdmin() {
  return Plan.find({}).sort({ sortOrder: 1, createdAt: 1 });
}

async function getPlanBySlug(slug) {
  const plan = await Plan.findOne({ slug });
  if (!plan) throw new ApiError(404, 'Plan nahi mila.', 'PLAN_NOT_FOUND');
  return plan;
}

async function createPlan(payload) {
  const existing = await Plan.findOne({ slug: payload.slug });
  if (existing) throw new ApiError(409, 'Is slug ka plan pehle se hai.', 'PLAN_EXISTS');
  return Plan.create(payload);
}

async function updatePlan(planId, payload) {
  const plan = await Plan.findById(planId);
  if (!plan) throw new ApiError(404, 'Plan nahi mila.', 'PLAN_NOT_FOUND');
  Object.assign(plan, payload);
  await plan.save();
  return plan;
}

async function togglePlanActive(planId) {
  const plan = await Plan.findById(planId);
  if (!plan) throw new ApiError(404, 'Plan nahi mila.', 'PLAN_NOT_FOUND');
  plan.isActive = !plan.isActive;
  await plan.save();
  return plan;
}

async function deletePlan(planId) {
  const plan = await Plan.findByIdAndDelete(planId);
  if (!plan) throw new ApiError(404, 'Plan nahi mila.', 'PLAN_NOT_FOUND');
  return plan;
}

// Convenience: 3 default tiers matching what the frontend (Membership.jsx)
// was already built against, so the feature works out of the box.
async function seedDefaultPlans() {
  const count = await Plan.countDocuments({});
  if (count > 0) {
    throw new ApiError(409, 'Plans pehle se maujood hain, seed dobara nahi chalega.', 'PLANS_ALREADY_EXIST');
  }

  const defaults = [
    {
      slug: 'pro',
      name: 'Pro',
      sortOrder: 1,
      pricing: { '1_month': 99900, '3_months': 199900, till_marriage: 499900 },
      features: {
        contactSharing: true,
        engagePlus: false,
        goldBadge: false,
        contactDetails: { '1_month': 10, '3_months': 30, till_marriage: 100 },
        superInterest: { '1_month': 5, '3_months': 15, till_marriage: 50 },
        spotlights: { '1_month': 0, '3_months': 2, till_marriage: 10 }
      }
    },
    {
      slug: 'pro_max',
      name: 'Pro Max',
      sortOrder: 2,
      topSeller: true,
      pricing: { '1_month': 199900, '3_months': 399900, till_marriage: 899900 },
      features: {
        contactSharing: true,
        engagePlus: true,
        goldBadge: false,
        contactDetails: { '1_month': 25, '3_months': 75, till_marriage: 250 },
        superInterest: { '1_month': 15, '3_months': 45, till_marriage: 150 },
        spotlights: { '1_month': 2, '3_months': 6, till_marriage: 25 }
      }
    },
    {
      slug: 'pro_supreme',
      name: 'Pro Supreme',
      sortOrder: 3,
      pricing: { '1_month': 299900, '3_months': 599900, till_marriage: 1299900 },
      features: {
        contactSharing: true,
        engagePlus: true,
        goldBadge: true,
        contactDetails: { '1_month': 100, '3_months': 300, till_marriage: 999 },
        superInterest: { '1_month': 50, '3_months': 150, till_marriage: 500 },
        spotlights: { '1_month': 5, '3_months': 15, till_marriage: 60 }
      }
    }
  ];

  return Plan.insertMany(defaults);
}

module.exports = {
  getPublicPlans,
  listPlansAdmin,
  getPlanBySlug,
  createPlan,
  updatePlan,
  togglePlanActive,
  deletePlan,
  seedDefaultPlans,
  DURATION_LABELS
};

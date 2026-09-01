const Transaction = require('../models/Transaction');
const Membership = require('../models/Membership');

// Revenue Analytics & Transaction Logs (admin)

async function listTransactions({ status, planSlug, page = 1, limit = 20 } = {}) {
  const query = {};
  if (status) query.status = status;
  if (planSlug) query.planSlug = planSlug;

  const skip = (page - 1) * limit;
  const [transactions, total] = await Promise.all([
    Transaction.find(query)
      .populate('user', 'name email phone')
      .populate('plan', 'name slug')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Transaction.countDocuments(query)
  ]);

  return { transactions, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
}

async function getRevenueAnalytics() {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const last30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const last12Months = new Date(now.getFullYear(), now.getMonth() - 11, 1);

  const [totalAgg, monthAgg, last30Agg, byPlanAgg, byMonthAgg, activeByPlan, statusCounts] = await Promise.all([
    Transaction.aggregate([{ $match: { status: 'paid' } }, { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } }]),
    Transaction.aggregate([{ $match: { status: 'paid', createdAt: { $gte: startOfMonth } } }, { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } }]),
    Transaction.aggregate([{ $match: { status: 'paid', createdAt: { $gte: last30Days } } }, { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } }]),
    Transaction.aggregate([{ $match: { status: 'paid' } }, { $group: { _id: '$planSlug', total: { $sum: '$amount' }, count: { $sum: 1 } } }, { $sort: { total: -1 } }]),
    Transaction.aggregate([
      { $match: { status: 'paid', createdAt: { $gte: last12Months } } },
      { $group: { _id: { y: { $year: '$createdAt' }, m: { $month: '$createdAt' } }, total: { $sum: '$amount' }, count: { $sum: 1 } } },
      { $sort: { '_id.y': 1, '_id.m': 1 } }
    ]),
    Membership.aggregate([{ $match: { isActive: true } }, { $group: { _id: '$plan', count: { $sum: 1 } } }]),
    Transaction.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }])
  ]);

  return {
    totalRevenue: totalAgg[0]?.total || 0,
    totalPaidTransactions: totalAgg[0]?.count || 0,
    thisMonthRevenue: monthAgg[0]?.total || 0,
    last30DaysRevenue: last30Agg[0]?.total || 0,
    revenueByPlan: byPlanAgg.map((r) => ({ plan: r._id, total: r.total, count: r.count })),
    revenueByMonth: byMonthAgg.map((r) => ({ year: r._id.y, month: r._id.m, total: r.total, count: r.count })),
    activeMembershipsByPlan: activeByPlan,
    transactionStatusCounts: statusCounts.reduce((acc, s) => ({ ...acc, [s._id]: s.count }), {})
  };
}

module.exports = { listTransactions, getRevenueAnalytics };

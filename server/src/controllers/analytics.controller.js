import Application from '../models/Application.model.js';
import Interview from '../models/Interview.model.js';

const STATUSES = ['wishlist', 'applied', 'oa', 'interview', 'offered', 'rejected', 'withdrawn'];
const TYPES = ['fulltime', 'internship', 'contract'];

function round1(n) {
  return Math.round(n * 10) / 10;
}

export async function getAnalytics(req, res) {
  const userId = req.user._id;

  const now = new Date();
  const sixMonthsAgo = new Date(now);
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
  const eightWeeksAgo = new Date(now.getTime() - 8 * 7 * 24 * 60 * 60 * 1000);

  const [
    statusAgg,
    monthlyTrendAgg,
    typeAgg,
    topCompaniesAgg,
    interviewCountsAgg,
    interviewRoundTypeAgg,
    weeklyActivityAgg,
  ] = await Promise.all([
    // 1. status breakdown
    Application.aggregate([
      { $match: { userId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    // 2. monthly trend (last 6 months)
    Application.aggregate([
      { $match: { userId, createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $project: { _id: 0, year: '$_id.year', month: '$_id.month', count: 1 } },
    ]),
    // 3. type breakdown
    Application.aggregate([
      { $match: { userId } },
      { $group: { _id: '$type', count: { $sum: 1 } } },
    ]),
    // 4. top companies
    Application.aggregate([
      { $match: { userId } },
      { $group: { _id: '$company', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
      { $project: { _id: 0, company: '$_id', count: 1 } },
    ]),
    // 6a. interview counts + avg questions
    Interview.aggregate([
      { $match: { userId } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          passed: { $sum: { $cond: [{ $eq: ['$outcome', 'passed'] }, 1, 0] } },
          failed: { $sum: { $cond: [{ $eq: ['$outcome', 'failed'] }, 1, 0] } },
          pending: { $sum: { $cond: [{ $eq: ['$outcome', 'pending'] }, 1, 0] } },
          avgQuestions: { $avg: { $size: { $ifNull: ['$questions', []] } } },
        },
      },
    ]),
    // 6b. most common round type
    Interview.aggregate([
      { $match: { userId } },
      { $group: { _id: '$roundType', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 1 },
    ]),
    // 7. weekly activity (last 8 weeks)
    Application.aggregate([
      { $match: { userId, createdAt: { $gte: eightWeeksAgo } } },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, week: { $week: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.week': 1 } },
      { $project: { _id: 0, week: '$_id.week', count: 1 } },
    ]),
  ]);

  // Assemble status breakdown with zero defaults.
  const statusBreakdown = STATUSES.reduce((acc, s) => ({ ...acc, [s]: 0 }), {});
  statusAgg.forEach((row) => {
    if (row._id in statusBreakdown) statusBreakdown[row._id] = row.count;
  });

  // Assemble type breakdown with zero defaults.
  const typeBreakdown = TYPES.reduce((acc, t) => ({ ...acc, [t]: 0 }), {});
  typeAgg.forEach((row) => {
    if (row._id in typeBreakdown) typeBreakdown[row._id] = row.count;
  });

  const totalApplications = STATUSES.reduce((sum, s) => sum + statusBreakdown[s], 0);

  // 5. response & offer rates (relative to applications that were actually sent).
  const appliedOrBeyond = totalApplications - statusBreakdown.wishlist;
  const gotResponse = statusBreakdown.oa + statusBreakdown.interview + statusBreakdown.offered;
  const responseRate = appliedOrBeyond > 0 ? round1((gotResponse / appliedOrBeyond) * 100) : 0;
  const offerRate =
    appliedOrBeyond > 0 ? round1((statusBreakdown.offered / appliedOrBeyond) * 100) : 0;

  const counts = interviewCountsAgg[0] || {
    total: 0,
    passed: 0,
    failed: 0,
    pending: 0,
    avgQuestions: 0,
  };

  const interviewStats = {
    total: counts.total,
    passed: counts.passed,
    failed: counts.failed,
    pending: counts.pending,
    avgQuestions: round1(counts.avgQuestions || 0),
    mostCommonRoundType: interviewRoundTypeAgg[0]?._id || null,
  };

  return res.status(200).json({
    success: true,
    data: {
      statusBreakdown,
      monthlyTrend: monthlyTrendAgg,
      typeBreakdown,
      topCompanies: topCompaniesAgg,
      responseRate,
      offerRate,
      interviewStats,
      weeklyActivity: weeklyActivityAgg,
      totalApplications,
      totalInterviews: interviewStats.total,
    },
  });
}

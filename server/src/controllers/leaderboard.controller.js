import LeaderboardEntry from '../models/LeaderboardEntry.model.js';
import Application from '../models/Application.model.js';
import Interview from '../models/Interview.model.js';

const SORT_FIELDS = ['totalOffers', 'totalApplications', 'totalInterviews', 'offerRate'];

// Recompute a user's aggregate stats from their applications and interviews.
async function calculateStats(userId) {
  const [totalApplications, totalOffers, totalRejections, totalInterviews, topCompaniesAgg] =
    await Promise.all([
      Application.countDocuments({ userId }),
      Application.countDocuments({ userId, status: 'offered' }),
      Application.countDocuments({ userId, status: 'rejected' }),
      Interview.countDocuments({ userId }),
      Application.aggregate([
        { $match: { userId } },
        { $group: { _id: '$company', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 3 },
      ]),
    ]);

  const offerRate =
    totalApplications > 0 ? Math.round((totalOffers / totalApplications) * 1000) / 10 : 0;

  return {
    totalApplications,
    totalOffers,
    totalRejections,
    totalInterviews,
    offerRate,
    topCompanies: topCompaniesAgg.map((c) => c._id),
  };
}

export async function optIn(req, res) {
  const { displayName, isAnonymous } = req.body;

  if (!displayName) {
    return res.status(400).json({ success: false, message: 'displayName is required' });
  }

  const stats = await calculateStats(req.user._id);

  const entry = await LeaderboardEntry.findOneAndUpdate(
    { userId: req.user._id },
    {
      userId: req.user._id,
      displayName,
      isAnonymous: Boolean(isAnonymous),
      isOptedIn: true,
      lastUpdated: new Date(),
      ...stats,
    },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );

  return res.status(200).json({ success: true, data: entry });
}

export async function optOut(req, res) {
  await LeaderboardEntry.findOneAndDelete({ userId: req.user._id });
  return res.status(200).json({ success: true, message: 'Removed from leaderboard' });
}

export async function refreshMyStats(req, res) {
  const entry = await LeaderboardEntry.findOne({ userId: req.user._id });

  if (!entry || !entry.isOptedIn) {
    return res.status(404).json({ success: false, message: 'You are not on the leaderboard' });
  }

  const stats = await calculateStats(req.user._id);
  Object.assign(entry, stats, { lastUpdated: new Date() });
  const updated = await entry.save();

  return res.status(200).json({ success: true, data: updated });
}

export async function getLeaderboard(req, res) {
  const { sortBy = 'totalOffers', limit = 50 } = req.query;
  const sortField = SORT_FIELDS.includes(sortBy) ? sortBy : 'totalOffers';

  const entries = await LeaderboardEntry.find({ isOptedIn: true })
    .sort({ [sortField]: -1 })
    .limit(Number(limit) || 50);

  const mapped = entries.map((e) => {
    const obj = e.toObject();
    if (obj.isAnonymous) obj.displayName = 'Anonymous Student';
    return obj;
  });

  return res.status(200).json({ success: true, data: mapped });
}

export async function getMyRank(req, res) {
  const entries = await LeaderboardEntry.find({ isOptedIn: true }).sort({ totalOffers: -1 });

  const index = entries.findIndex((e) => e.userId.equals(req.user._id));
  const rank = index === -1 ? null : index + 1;
  const entry = index === -1 ? null : entries[index];

  return res.status(200).json({
    success: true,
    data: { rank, total: entries.length, entry },
  });
}

const Enquiry = require('../models/Enquiry');
const asyncHandler = require('../utils/asyncHandler');
const { ok } = require('../utils/response');
const { getOffset, startOfDay, lastDays } = require('../utils/dates');

exports.getStats = asyncHandler(async (req, res) => {
  const grouped = await Enquiry.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]);
  const by = Object.fromEntries(grouped.map((g) => [g._id, g.count]));
  const stats = {
    total: grouped.reduce((n, g) => n + g.count, 0),
    new: by.New || 0,
    contacted: by.Contacted || 0,
    inProgress: by['In Progress'] || 0,
    converted: by.Converted || 0,
    closed: by.Closed || 0,
  };
  return ok(res, { stats });
});

exports.getTrends = asyncHandler(async (req, res) => {
  const days = lastDays(7);
  const rows = await Enquiry.aggregate([
    { $match: { createdAt: { $gte: startOfDay(days[0]) } } },
    { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: getOffset() } }, count: { $sum: 1 } } },
  ]);
  const counts = Object.fromEntries(rows.map((r) => [r._id, r.count]));
  const trends = days.map((date) => ({ date, count: counts[date] || 0 }));
  return ok(res, { trends, total: trends.reduce((n, d) => n + d.count, 0) });
});

exports.getRecent = asyncHandler(async (req, res) => {
  const items = await Enquiry.find().sort({ createdAt: -1 }).limit(5).lean();
  return ok(res, { items });
});

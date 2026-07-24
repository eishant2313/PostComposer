import asyncHandler from 'express-async-handler';
import Post from '../models/Post.js';
import { PLATFORMS } from '../utils/platformRules.js';

/**
 * @desc    Aggregate analytics summary from real Post data
 * @route   GET /api/analytics/summary
 * @access  Private (all roles — read-only data)
 *
 * NOTE: This build has no live integration with the actual social
 * platforms, so there's no real engagement data (likes/shares/impressions)
 * to report. Everything below is computed from what PostComposer itself
 * actually knows: how many posts exist, in what state, targeting which
 * platforms, and when they were created/scheduled.
 */
export const getAnalyticsSummary = asyncHandler(async (req, res) => {
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  const [statusCounts, platformCounts, postsOverTime, upcomingScheduled, totalPosts] =
    await Promise.all([
      Post.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Post.aggregate([
        { $unwind: '$platforms' },
        { $group: { _id: '$platforms', count: { $sum: 1 } } },
      ]),
      Post.aggregate([
        { $match: { createdAt: { $gte: thirtyDaysAgo } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      Post.countDocuments({
        status: 'scheduled',
        scheduledAt: { $gte: now, $lte: sevenDaysFromNow },
      }),
      Post.countDocuments({}),
    ]);

  // Normalize aggregation results (which omit zero-count buckets) into a
  // predictable shape the frontend can render without null-checking.
  const statusMap = { draft: 0, scheduled: 0, published: 0 };
  statusCounts.forEach(({ _id, count }) => {
    if (_id in statusMap) statusMap[_id] = count;
  });

  const platformMap = Object.fromEntries(PLATFORMS.map((p) => [p, 0]));
  platformCounts.forEach(({ _id, count }) => {
    if (_id in platformMap) platformMap[_id] = count;
  });

  res.status(200).json({
    success: true,
    data: {
      totalPosts,
      byStatus: statusMap,
      byPlatform: platformMap,
      postsOverTime: postsOverTime.map((d) => ({ date: d._id, count: d.count })),
      upcomingScheduledCount: upcomingScheduled,
      generatedAt: now.toISOString(),
    },
  });
});

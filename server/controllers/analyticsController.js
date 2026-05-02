const Issue = require('../models/Issue');
const AppError = require('../utils/AppError');

// @desc    Get summary analytics
// @route   GET /api/admin/analytics/summary
// @access  Admin
exports.getSummary = async (req, res, next) => {
  try {
    const [statusCounts, categoryCounts, totalIssues] = await Promise.all([
      Issue.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Issue.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
      ]),
      Issue.countDocuments(),
    ]);

    // Calculate average resolution time
    const resolvedIssues = await Issue.find({
      status: 'resolved',
      resolvedAt: { $exists: true },
    })
      .select('createdAt resolvedAt')
      .lean();

    let avgResolutionHours = 0;
    if (resolvedIssues.length > 0) {
      const totalHours = resolvedIssues.reduce((sum, issue) => {
        return sum + (issue.resolvedAt - issue.createdAt) / (1000 * 60 * 60);
      }, 0);
      avgResolutionHours = Math.round(totalHours / resolvedIssues.length);
    }

    res.status(200).json({
      success: true,
      data: {
        totalIssues,
        byStatus: statusCounts,
        byCategory: categoryCounts,
        avgResolutionHours,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get trend data
// @route   GET /api/admin/analytics/trend
// @access  Admin
exports.getTrend = async (req, res, next) => {
  try {
    const { period = 'daily', days = 30 } = req.query;

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    let groupFormat;
    switch (period) {
      case 'weekly':
        groupFormat = { $isoWeek: '$createdAt' };
        break;
      case 'monthly':
        groupFormat = { $month: '$createdAt' };
        break;
      default:
        groupFormat = {
          $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
        };
    }

    const trend = await Issue.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      {
        $group: {
          _id: groupFormat,
          count: { $sum: 1 },
          resolved: {
            $sum: { $cond: [{ $eq: ['$status', 'resolved'] }, 1, 0] },
          },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.status(200).json({
      success: true,
      data: trend,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get heatmap data
// @route   GET /api/admin/analytics/heatmap
// @access  Admin
exports.getHeatmap = async (req, res, next) => {
  try {
    const issues = await Issue.find({})
      .select('location category status')
      .lean();

    const features = issues.map((issue) => ({
      type: 'Feature',
      geometry: issue.location,
      properties: {
        category: issue.category,
        status: issue.status,
      },
    }));

    res.status(200).json({
      success: true,
      data: {
        type: 'FeatureCollection',
        features,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Export issues as CSV
// @route   GET /api/admin/export/csv
// @access  Admin
exports.exportCSV = async (req, res, next) => {
  try {
    const { status, category, from, to } = req.query;
    const query = {};

    if (status) query.status = status;
    if (category) query.category = category;
    if (from || to) {
      query.createdAt = {};
      if (from) query.createdAt.$gte = new Date(from);
      if (to) query.createdAt.$lte = new Date(to);
    }

    const issues = await Issue.find(query)
      .populate('reporter', 'name email')
      .populate('assignedTo', 'name email')
      .sort('-createdAt')
      .lean();

    // Build CSV
    const headers = [
      'ID', 'Title', 'Description', 'Category', 'Status', 'Severity',
      'Address', 'Latitude', 'Longitude', 'Reporter', 'Reporter Email',
      'Assigned To', 'Upvotes', 'Created At', 'Resolved At',
    ];

    const rows = issues.map((i) => [
      i._id,
      `"${(i.title || '').replace(/"/g, '""')}"`,
      `"${(i.description || '').replace(/"/g, '""')}"`,
      i.category,
      i.status,
      i.severity || '',
      `"${(i.address || '').replace(/"/g, '""')}"`,
      i.location?.coordinates?.[1] || '',
      i.location?.coordinates?.[0] || '',
      i.reporter?.name || '',
      i.reporter?.email || '',
      i.assignedTo?.name || '',
      i.upvotes?.length || 0,
      i.createdAt?.toISOString() || '',
      i.resolvedAt?.toISOString() || '',
    ]);

    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=quickcare-issues.csv');
    res.status(200).send(csv);
  } catch (error) {
    next(error);
  }
};

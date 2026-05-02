const Joi = require('joi');
const Issue = require('../models/Issue');
const AppError = require('../utils/AppError');
const { uploadToCloudinary } = require('../middleware/upload');

// Validation schemas
const createIssueSchema = Joi.object({
  title: Joi.string().trim().max(120).required(),
  description: Joi.string().trim().max(2000).required(),
  category: Joi.string()
    .valid(...Issue.CATEGORIES)
    .required(),
  severity: Joi.string()
    .valid(...Issue.SEVERITIES)
    .default('medium'),
  longitude: Joi.number().min(-180).max(180).required(),
  latitude: Joi.number().min(-90).max(90).required(),
  address: Joi.string().trim().allow('').default(''),
});

const updateIssueSchema = Joi.object({
  title: Joi.string().trim().max(120),
  description: Joi.string().trim().max(2000),
  category: Joi.string().valid(...Issue.CATEGORIES),
  severity: Joi.string().valid(...Issue.SEVERITIES),
  address: Joi.string().trim().allow(''),
}).min(1);

// @desc    Get all issues (with filters)
// @route   GET /api/issues
// @access  Public
exports.getIssues = async (req, res, next) => {
  try {
    const {
      status,
      category,
      reporter,
      from,
      to,
      sort = '-createdAt',
      page = 1,
      limit = 20,
    } = req.query;

    const query = {};

    if (status) query.status = status;
    if (category) query.category = category;
    if (reporter) query.reporter = reporter;

    if (from || to) {
      query.createdAt = {};
      if (from) query.createdAt.$gte = new Date(from);
      if (to) query.createdAt.$lte = new Date(to);
    }

    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit)));
    const skip = (pageNum - 1) * limitNum;

    const [issues, total] = await Promise.all([
      Issue.find(query)
        .populate('reporter', 'name email avatarUrl')
        .populate('assignedTo', 'name email')
        .sort(sort)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Issue.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      data: issues,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single issue
// @route   GET /api/issues/:id
// @access  Public
exports.getIssueById = async (req, res, next) => {
  try {
    const issue = await Issue.findById(req.params.id)
      .populate('reporter', 'name email avatarUrl')
      .populate('assignedTo', 'name email avatarUrl');

    if (!issue) {
      return next(new AppError('Issue not found.', 404));
    }

    res.status(200).json({
      success: true,
      data: issue,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new issue
// @route   POST /api/issues
// @access  Private (Citizen+)
exports.createIssue = async (req, res, next) => {
  try {
    const { error, value } = createIssueSchema.validate(req.body);
    if (error) return next(new AppError(error.details[0].message, 400));

    const { title, description, category, severity, longitude, latitude, address } = value;

    // Upload images to Cloudinary if present
    let imageUrls = [];
    if (req.files && req.files.length > 0) {
      const uploadPromises = req.files.map((file) =>
        uploadToCloudinary(file.buffer, 'quickcare/issues')
      );
      const results = await Promise.all(uploadPromises);
      imageUrls = results.map((r) => r.secure_url);
    }

    const issue = await Issue.create({
      title,
      description,
      category,
      severity,
      location: {
        type: 'Point',
        coordinates: [longitude, latitude],
      },
      address,
      images: imageUrls,
      reporter: req.user._id,
    });

    const populated = await Issue.findById(issue._id)
      .populate('reporter', 'name email avatarUrl');

    // Emit Socket.IO event
    const io = req.app.get('io');
    if (io) {
      io.emit('issue:created', populated);
    }

    res.status(201).json({
      success: true,
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update issue
// @route   PATCH /api/issues/:id
// @access  Private (Owner while Open, or Admin)
exports.updateIssue = async (req, res, next) => {
  try {
    const { error, value } = updateIssueSchema.validate(req.body);
    if (error) return next(new AppError(error.details[0].message, 400));

    const issue = await Issue.findById(req.params.id);
    if (!issue) return next(new AppError('Issue not found.', 404));

    // Citizens can only edit their own issues while status is 'open'
    if (req.user.role !== 'admin') {
      if (issue.reporter.toString() !== req.user._id.toString()) {
        return next(new AppError('You can only edit your own issues.', 403));
      }
      if (issue.status !== 'open') {
        return next(new AppError('You can only edit issues that are still open.', 403));
      }
    }

    Object.assign(issue, value);
    await issue.save();

    const populated = await Issue.findById(issue._id)
      .populate('reporter', 'name email avatarUrl')
      .populate('assignedTo', 'name email');

    const io = req.app.get('io');
    if (io) {
      io.emit('issue:updated', populated);
    }

    res.status(200).json({
      success: true,
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update issue status (Admin only)
// @route   PATCH /api/issues/:id/status
// @access  Admin
exports.updateIssueStatus = async (req, res, next) => {
  try {
    const { status, assignedTo } = req.body;

    if (!status || !Issue.STATUSES.includes(status)) {
      return next(new AppError('Invalid status value.', 400));
    }

    const issue = await Issue.findById(req.params.id);
    if (!issue) return next(new AppError('Issue not found.', 404));

    issue.status = status;
    if (assignedTo) issue.assignedTo = assignedTo;
    if (status === 'resolved') issue.resolvedAt = new Date();

    await issue.save();

    const populated = await Issue.findById(issue._id)
      .populate('reporter', 'name email avatarUrl')
      .populate('assignedTo', 'name email');

    const io = req.app.get('io');
    if (io) {
      io.to(`issue:${issue._id}`).emit('issue:statusChanged', populated);
      io.emit('issue:updated', populated);
    }

    res.status(200).json({
      success: true,
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete/archive issue (Admin only)
// @route   DELETE /api/issues/:id
// @access  Admin
exports.deleteIssue = async (req, res, next) => {
  try {
    const issue = await Issue.findByIdAndDelete(req.params.id);
    if (!issue) return next(new AppError('Issue not found.', 404));

    const io = req.app.get('io');
    if (io) {
      io.emit('issue:deleted', { id: req.params.id });
    }

    res.status(200).json({
      success: true,
      message: 'Issue deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get nearby issues
// @route   GET /api/issues/nearby
// @access  Public
exports.getNearbyIssues = async (req, res, next) => {
  try {
    const { lat, lng, radius = 5 } = req.query;

    if (!lat || !lng) {
      return next(new AppError('Latitude and longitude are required.', 400));
    }

    const radiusInMeters = parseFloat(radius) * 1000;

    const issues = await Issue.find({
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)],
          },
          $maxDistance: radiusInMeters,
        },
      },
    })
      .populate('reporter', 'name email avatarUrl')
      .limit(100)
      .lean();

    res.status(200).json({
      success: true,
      data: issues,
      count: issues.length,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle upvote on issue
// @route   POST /api/issues/:id/upvote
// @access  Private
exports.toggleUpvote = async (req, res, next) => {
  try {
    const issue = await Issue.findById(req.params.id);
    if (!issue) return next(new AppError('Issue not found.', 404));

    const userId = req.user._id;
    const index = issue.upvotes.indexOf(userId);

    if (index > -1) {
      issue.upvotes.splice(index, 1);
    } else {
      issue.upvotes.push(userId);
    }

    await issue.save();

    res.status(200).json({
      success: true,
      data: {
        upvotes: issue.upvotes,
        upvoteCount: issue.upvotes.length,
        hasUpvoted: index === -1, // toggled ON
      },
    });
  } catch (error) {
    next(error);
  }
};

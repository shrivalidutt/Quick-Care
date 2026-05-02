const Joi = require('joi');
const Comment = require('../models/Comment');
const Issue = require('../models/Issue');
const AppError = require('../utils/AppError');

const commentSchema = Joi.object({
  body: Joi.string().trim().max(1000).required(),
  isAdminNote: Joi.boolean().default(false),
});

// @desc    Get comments for an issue
// @route   GET /api/issues/:id/comments
// @access  Public
exports.getComments = async (req, res, next) => {
  try {
    const comments = await Comment.find({ issue: req.params.id })
      .populate('author', 'name email avatarUrl role')
      .sort('createdAt')
      .lean();

    res.status(200).json({
      success: true,
      data: comments,
      count: comments.length,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add comment to issue
// @route   POST /api/issues/:id/comments
// @access  Private
exports.addComment = async (req, res, next) => {
  try {
    const { error, value } = commentSchema.validate(req.body);
    if (error) return next(new AppError(error.details[0].message, 400));

    // Verify issue exists
    const issue = await Issue.findById(req.params.id);
    if (!issue) return next(new AppError('Issue not found.', 404));

    // Only admins can add admin notes
    if (value.isAdminNote && req.user.role !== 'admin') {
      return next(new AppError('Only admins can add internal notes.', 403));
    }

    const comment = await Comment.create({
      issue: req.params.id,
      author: req.user._id,
      body: value.body,
      isAdminNote: value.isAdminNote,
    });

    const populated = await Comment.findById(comment._id).populate(
      'author',
      'name email avatarUrl role'
    );

    // Emit Socket.IO event
    const io = req.app.get('io');
    if (io) {
      io.to(`issue:${req.params.id}`).emit('comment:created', populated);
    }

    res.status(201).json({
      success: true,
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Edit own comment (within 10 minutes)
// @route   PATCH /api/comments/:commentId
// @access  Private (Author only)
exports.editComment = async (req, res, next) => {
  try {
    const { body } = req.body;
    if (!body || body.trim().length === 0) {
      return next(new AppError('Comment body is required.', 400));
    }

    const comment = await Comment.findById(req.params.commentId);
    if (!comment) return next(new AppError('Comment not found.', 404));

    // Check ownership
    if (comment.author.toString() !== req.user._id.toString()) {
      return next(new AppError('You can only edit your own comments.', 403));
    }

    // Check 10-minute window
    const minutesSinceCreation =
      (Date.now() - comment.createdAt.getTime()) / (1000 * 60);
    if (minutesSinceCreation > 10) {
      return next(new AppError('Comments can only be edited within 10 minutes.', 403));
    }

    comment.body = body.trim();
    comment.editedAt = new Date();
    await comment.save();

    const populated = await Comment.findById(comment._id).populate(
      'author',
      'name email avatarUrl role'
    );

    res.status(200).json({
      success: true,
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete comment (Author or Admin)
// @route   DELETE /api/comments/:commentId
// @access  Private
exports.deleteComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.commentId);
    if (!comment) return next(new AppError('Comment not found.', 404));

    // Check: author or admin
    if (
      comment.author.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return next(new AppError('Not authorized to delete this comment.', 403));
    }

    await Comment.findByIdAndDelete(req.params.commentId);

    res.status(200).json({
      success: true,
      message: 'Comment deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

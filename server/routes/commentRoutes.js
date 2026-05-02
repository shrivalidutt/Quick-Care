const express = require('express');
const router = express.Router({ mergeParams: true });
const {
  getComments,
  addComment,
  editComment,
  deleteComment,
} = require('../controllers/commentController');
const { protect } = require('../middleware/auth');

// Routes nested under /api/issues/:id/comments
router.get('/', getComments);
router.post('/', protect, addComment);

// Standalone routes for /api/comments/:commentId
router.patch('/:commentId', protect, editComment);
router.delete('/:commentId', protect, deleteComment);

module.exports = router;

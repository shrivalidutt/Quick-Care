const express = require('express');
const router = express.Router();
const {
  getIssues,
  getIssueById,
  createIssue,
  updateIssue,
  updateIssueStatus,
  deleteIssue,
  getNearbyIssues,
  toggleUpvote,
} = require('../controllers/issueController');
const { protect, authorize } = require('../middleware/auth');
const { upload } = require('../middleware/upload');

// Public routes
router.get('/nearby', getNearbyIssues);
router.get('/', getIssues);
router.get('/:id', getIssueById);

// Protected routes
router.post('/', protect, upload.array('images', 5), createIssue);
router.patch('/:id', protect, updateIssue);
router.patch('/:id/status', protect, authorize('admin'), updateIssueStatus);
router.delete('/:id', protect, authorize('admin'), deleteIssue);
router.post('/:id/upvote', protect, toggleUpvote);

module.exports = router;

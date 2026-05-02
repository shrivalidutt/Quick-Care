const express = require('express');
const router = express.Router();
const {
  getSummary,
  getTrend,
  getHeatmap,
  exportCSV,
} = require('../controllers/analyticsController');
const { protect, authorize } = require('../middleware/auth');

// All analytics routes are admin-only
router.use(protect, authorize('admin'));

router.get('/summary', getSummary);
router.get('/trend', getTrend);
router.get('/heatmap', getHeatmap);
router.get('/export/csv', exportCSV);

module.exports = router;

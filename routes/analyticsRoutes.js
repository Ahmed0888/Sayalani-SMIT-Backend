const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');
const { adminAnalytics, doctorAnalytics } = require('../controllers/analyticsController');

router.get('/admin', protect, authorize('admin'), adminAnalytics);
router.get('/doctor/:id', protect, authorize('admin', 'doctor'), doctorAnalytics);

module.exports = router;

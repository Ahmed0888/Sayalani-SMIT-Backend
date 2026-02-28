const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');
const { symptomCheck, getDiagnosisLogs } = require('../controllers/diagnosisController');

router.post('/symptom-check', protect, authorize('doctor'), symptomCheck);
router.get('/diagnosis-logs', protect, authorize('admin', 'doctor'), getDiagnosisLogs);

module.exports = router;

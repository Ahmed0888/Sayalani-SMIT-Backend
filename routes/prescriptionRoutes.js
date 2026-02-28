const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');
const {
    createPrescription,
    getByPatient,
    downloadPDF,
} = require('../controllers/prescriptionController');

router.post('/', protect, authorize('doctor'), createPrescription);
router.get('/:patientId', protect, authorize('admin', 'doctor', 'patient'), getByPatient);
router.get('/:id/pdf', protect, authorize('admin', 'doctor', 'patient'), downloadPDF);

module.exports = router;

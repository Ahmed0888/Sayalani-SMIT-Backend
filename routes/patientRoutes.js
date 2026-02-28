const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');
const {
    createPatient,
    getPatients,
    getPatientById,
    updatePatient,
} = require('../controllers/patientController');

router.post('/', protect, authorize('admin', 'receptionist'), createPatient);
router.get('/', protect, authorize('admin', 'doctor', 'receptionist'), getPatients);
router.get('/:id', protect, authorize('admin', 'doctor', 'receptionist'), getPatientById);
router.put('/:id', protect, authorize('admin', 'receptionist'), updatePatient);

module.exports = router;

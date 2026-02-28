const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const { authorize } = require('../middlewares/roleMiddleware');
const {
    createAppointment,
    getAppointments,
    updateAppointment,
} = require('../controllers/appointmentController');

router.post('/', protect, authorize('admin', 'doctor', 'receptionist'), createAppointment);
router.get('/', protect, authorize('admin', 'doctor', 'receptionist'), getAppointments);
router.put('/:id', protect, authorize('admin', 'doctor', 'receptionist'), updateAppointment);

module.exports = router;

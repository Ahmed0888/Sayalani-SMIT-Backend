const Appointment = require('../models/Appointment');
const Joi = require('joi');

const appointmentSchema = Joi.object({
    patientId: Joi.string().required(),
    doctorId: Joi.string().required(),
    date: Joi.date().required(),
    timeSlot: Joi.string().trim().required(),
    reason: Joi.string().trim().allow(''),
    notes: Joi.string().trim().allow(''),
    status: Joi.string().valid('pending', 'confirmed', 'completed', 'cancelled'),
});

// POST /api/appointments
const createAppointment = async (req, res) => {
    try {
        const { error } = appointmentSchema.validate(req.body);
        if (error) return res.status(400).json({ success: false, message: error.details[0].message });

        const appointment = await Appointment.create(req.body);
        const populated = await appointment.populate([
            { path: 'patientId', select: 'name age gender contact' },
            { path: 'doctorId', select: 'name specialization' },
        ]);

        res.status(201).json({ success: true, data: populated });
    } catch (error) {
        console.error('CreateAppointment Error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// GET /api/appointments — query: ?doctorId=&date=&status=
const getAppointments = async (req, res) => {
    try {
        const { doctorId, date, status } = req.query;
        const filter = {};

        if (doctorId) filter.doctorId = doctorId;
        if (status) filter.status = status;

        if (date) {
            const startOfDay = new Date(date);
            startOfDay.setHours(0, 0, 0, 0);
            const endOfDay = new Date(date);
            endOfDay.setHours(23, 59, 59, 999);
            filter.date = { $gte: startOfDay, $lte: endOfDay };
        }

        // If doctor role, only their appointments
        if (req.user.role === 'doctor') {
            filter.doctorId = req.user._id;
        }

        const appointments = await Appointment.find(filter)
            .populate('patientId', 'name age gender contact')
            .populate('doctorId', 'name specialization')
            .sort({ date: -1, timeSlot: 1 });

        res.json({ success: true, data: appointments });
    } catch (error) {
        console.error('GetAppointments Error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// PUT /api/appointments/:id — update status/notes
const updateAppointment = async (req, res) => {
    try {
        const { status, notes } = req.body;
        const appointment = await Appointment.findByIdAndUpdate(
            req.params.id,
            { status, notes },
            { new: true, runValidators: true }
        )
            .populate('patientId', 'name age gender contact')
            .populate('doctorId', 'name specialization');

        if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });

        res.json({ success: true, data: appointment });
    } catch (error) {
        console.error('UpdateAppointment Error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

module.exports = { createAppointment, getAppointments, updateAppointment };

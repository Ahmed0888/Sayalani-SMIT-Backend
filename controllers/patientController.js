const Patient = require('../models/Patient');
const Appointment = require('../models/Appointment');
const Prescription = require('../models/Prescription');
const DiagnosisLog = require('../models/DiagnosisLog');
const Joi = require('joi');

const patientSchema = Joi.object({
    name: Joi.string().trim().max(100).required(),
    age: Joi.number().min(0).max(150).required(),
    gender: Joi.string().valid('male', 'female', 'other').required(),
    contact: Joi.string().trim().required(),
    address: Joi.string().trim().allow(''),
    bloodGroup: Joi.string().valid('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', '').allow(''),
    medicalHistory: Joi.string().allow(''),
});

// POST /api/patients
const createPatient = async (req, res) => {
    try {
        const { error } = patientSchema.validate(req.body);
        if (error) return res.status(400).json({ success: false, message: error.details[0].message });

        const patient = await Patient.create({ ...req.body, createdBy: req.user._id });
        res.status(201).json({ success: true, data: patient });
    } catch (error) {
        console.error('CreatePatient Error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// GET /api/patients
const getPatients = async (req, res) => {
    try {
        const { search } = req.query;
        const filter = {};
        if (search) {
            filter.$or = [
                { name: { $regex: search, $options: 'i' } },
                { contact: { $regex: search, $options: 'i' } },
            ];
        }

        const patients = await Patient.find(filter)
            .populate('createdBy', 'name role')
            .sort({ createdAt: -1 });

        res.json({ success: true, data: patients });
    } catch (error) {
        console.error('GetPatients Error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// GET /api/patients/:id — single patient + timeline
const getPatientById = async (req, res) => {
    try {
        const patient = await Patient.findById(req.params.id).populate('createdBy', 'name role');
        if (!patient) return res.status(404).json({ success: false, message: 'Patient not found' });

        // Fetch related records for timeline
        const [appointments, prescriptions, diagnosisLogs] = await Promise.all([
            Appointment.find({ patientId: patient._id })
                .populate('doctorId', 'name specialization')
                .sort({ date: -1 }),
            Prescription.find({ patientId: patient._id })
                .populate('doctorId', 'name')
                .sort({ createdAt: -1 }),
            DiagnosisLog.find({ patientId: patient._id })
                .populate('doctorId', 'name')
                .sort({ createdAt: -1 }),
        ]);

        res.json({
            success: true,
            data: {
                patient,
                appointments,
                prescriptions,
                diagnosisLogs,
            },
        });
    } catch (error) {
        console.error('GetPatientById Error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// PUT /api/patients/:id
const updatePatient = async (req, res) => {
    try {
        const { error } = patientSchema.validate(req.body);
        if (error) return res.status(400).json({ success: false, message: error.details[0].message });

        const patient = await Patient.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        });

        if (!patient) return res.status(404).json({ success: false, message: 'Patient not found' });

        res.json({ success: true, data: patient });
    } catch (error) {
        console.error('UpdatePatient Error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

module.exports = { createPatient, getPatients, getPatientById, updatePatient };

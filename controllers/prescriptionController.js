const Prescription = require('../models/Prescription');
const Patient = require('../models/Patient');
const User = require('../models/User');
const { generatePrescriptionPDF } = require('../utils/generatePDF');
const Joi = require('joi');

const prescriptionSchema = Joi.object({
    patientId: Joi.string().required(),
    medicines: Joi.array()
        .items(
            Joi.object({
                name: Joi.string().required(),
                dosage: Joi.string().required(),
                duration: Joi.string().required(),
            })
        )
        .min(1)
        .required(),
    diagnosis: Joi.string().trim().allow(''),
    instructions: Joi.string().trim().allow(''),
});

// POST /api/prescriptions — Doctor only
const createPrescription = async (req, res) => {
    try {
        const { error } = prescriptionSchema.validate(req.body);
        if (error) return res.status(400).json({ success: false, message: error.details[0].message });

        const prescription = await Prescription.create({
            ...req.body,
            doctorId: req.user._id,
        });

        const populated = await prescription.populate([
            { path: 'patientId', select: 'name age gender contact' },
            { path: 'doctorId', select: 'name specialization' },
        ]);

        res.status(201).json({ success: true, data: populated });
    } catch (error) {
        console.error('CreatePrescription Error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// GET /api/prescriptions/:patientId
const getByPatient = async (req, res) => {
    try {
        const prescriptions = await Prescription.find({ patientId: req.params.patientId })
            .populate('doctorId', 'name specialization')
            .sort({ createdAt: -1 });

        res.json({ success: true, data: prescriptions });
    } catch (error) {
        console.error('GetByPatient Error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// GET /api/prescriptions/:id/pdf — Stream PDF download
const downloadPDF = async (req, res) => {
    try {
        const prescription = await Prescription.findById(req.params.id);
        if (!prescription) return res.status(404).json({ success: false, message: 'Prescription not found' });

        const [doctor, patient] = await Promise.all([
            User.findById(prescription.doctorId),
            Patient.findById(prescription.patientId),
        ]);

        if (!doctor || !patient) {
            return res.status(404).json({ success: false, message: 'Doctor or Patient not found' });
        }

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader(
            'Content-Disposition',
            `attachment; filename=prescription-${patient.name.replace(/\s+/g, '_')}-${Date.now()}.pdf`
        );

        const pdfDoc = generatePrescriptionPDF(prescription, doctor, patient);
        pdfDoc.pipe(res);
    } catch (error) {
        console.error('DownloadPDF Error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

module.exports = { createPrescription, getByPatient, downloadPDF };

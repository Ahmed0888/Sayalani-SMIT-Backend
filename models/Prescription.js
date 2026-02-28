const mongoose = require('mongoose');

const prescriptionSchema = new mongoose.Schema(
    {
        patientId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Patient',
            required: [true, 'Patient is required'],
        },
        doctorId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Doctor is required'],
        },
        medicines: [
            {
                name: { type: String, required: true, trim: true },
                dosage: { type: String, required: true, trim: true },
                duration: { type: String, required: true, trim: true },
            },
        ],
        diagnosis: {
            type: String,
            trim: true,
        },
        instructions: {
            type: String,
            trim: true,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model('Prescription', prescriptionSchema);

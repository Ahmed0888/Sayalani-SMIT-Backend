const mongoose = require('mongoose');

const diagnosisLogSchema = new mongoose.Schema(
    {
        patientId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Patient',
        },
        doctorId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        symptoms: {
            type: String,
            required: [true, 'Symptoms are required'],
        },
        age: {
            type: Number,
        },
        gender: {
            type: String,
        },
        aiResponse: {
            type: mongoose.Schema.Types.Mixed,
            default: {},
        },
        riskLevel: {
            type: String,
            enum: ['Low', 'Medium', 'High', 'Unknown'],
            default: 'Unknown',
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model('DiagnosisLog', diagnosisLogSchema);

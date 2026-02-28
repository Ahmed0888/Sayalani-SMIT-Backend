const DiagnosisLog = require('../models/DiagnosisLog');
const { analyzeSymptoms } = require('../services/aiService');
const Joi = require('joi');

const symptomSchema = Joi.object({
    symptoms: Joi.string().trim().min(3).required(),
    age: Joi.number().min(0).max(150).required(),
    gender: Joi.string().valid('male', 'female', 'other').required(),
    patientId: Joi.string().allow('', null),
});

// POST /api/ai/symptom-check — Doctor only, plan-gated
const symptomCheck = async (req, res) => {
    try {
        // Plan gate: only pro plan can use AI
        if (req.user.plan === 'free') {
            return res.status(403).json({
                success: false,
                message: 'AI features require a Pro plan. Please upgrade to access smart diagnosis.',
            });
        }

        const { error } = symptomSchema.validate(req.body);
        if (error) return res.status(400).json({ success: false, message: error.details[0].message });

        const { symptoms, age, gender, patientId } = req.body;

        const aiResult = await analyzeSymptoms({ symptoms, age, gender });

        // Save diagnosis log
        const log = await DiagnosisLog.create({
            patientId: patientId || null,
            doctorId: req.user._id,
            symptoms,
            age,
            gender,
            aiResponse: aiResult,
            riskLevel: aiResult.riskLevel || 'Unknown',
        });

        res.json({
            success: true,
            data: {
                ...aiResult,
                logId: log._id,
            },
        });
    } catch (error) {
        console.error('SymptomCheck Error:', error);
        res.status(500).json({
            success: false,
            message: 'AI service error',
            data: {
                possibleConditions: [],
                riskLevel: 'Unknown',
                suggestedTests: [],
            },
        });
    }
};

// GET /api/ai/diagnosis-logs — Doctor's logs
const getDiagnosisLogs = async (req, res) => {
    try {
        const filter = {};
        if (req.user.role === 'doctor') {
            filter.doctorId = req.user._id;
        }

        const logs = await DiagnosisLog.find(filter)
            .populate('patientId', 'name age gender')
            .populate('doctorId', 'name')
            .sort({ createdAt: -1 })
            .limit(50);

        res.json({ success: true, data: logs });
    } catch (error) {
        console.error('GetDiagnosisLogs Error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

module.exports = { symptomCheck, getDiagnosisLogs };

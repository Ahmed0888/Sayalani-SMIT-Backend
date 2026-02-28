const User = require('../models/User');
const Patient = require('../models/Patient');
const Appointment = require('../models/Appointment');
const Prescription = require('../models/Prescription');
const DiagnosisLog = require('../models/DiagnosisLog');

// GET /api/analytics/admin — Admin overview
const adminAnalytics = async (req, res) => {
    try {
        const [totalUsers, totalPatients, totalAppointments, totalPrescriptions, totalDiagnosis] =
            await Promise.all([
                User.countDocuments(),
                Patient.countDocuments(),
                Appointment.countDocuments(),
                Prescription.countDocuments(),
                DiagnosisLog.countDocuments(),
            ]);

        // Role breakdown
        const [doctors, receptionists, patients] = await Promise.all([
            User.countDocuments({ role: 'doctor' }),
            User.countDocuments({ role: 'receptionist' }),
            User.countDocuments({ role: 'patient' }),
        ]);

        // Monthly appointments (last 6 months)
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

        const monthlyAppointments = await Appointment.aggregate([
            { $match: { createdAt: { $gte: sixMonthsAgo } } },
            {
                $group: {
                    _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
                    count: { $sum: 1 },
                },
            },
            { $sort: { _id: 1 } },
        ]);

        // Appointment status breakdown
        const appointmentsByStatus = await Appointment.aggregate([
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 },
                },
            },
        ]);

        // Recent patients (last 5)
        const recentPatients = await Patient.find().sort({ createdAt: -1 }).limit(5).select('name age gender createdAt');

        res.json({
            success: true,
            data: {
                counts: {
                    totalUsers,
                    totalPatients,
                    totalAppointments,
                    totalPrescriptions,
                    totalDiagnosis,
                    doctors,
                    receptionists,
                    patients,
                },
                monthlyAppointments,
                appointmentsByStatus,
                recentPatients,
            },
        });
    } catch (error) {
        console.error('AdminAnalytics Error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// GET /api/analytics/doctor/:id — Doctor's own stats
const doctorAnalytics = async (req, res) => {
    try {
        const doctorId = req.params.id;

        // Restrict to own stats if doctor role
        if (req.user.role === 'doctor' && req.user._id.toString() !== doctorId) {
            return res.status(403).json({ success: false, message: 'Access denied' });
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);

        const [totalAppointments, todayAppointments, completedAppointments, totalPrescriptions, totalDiagnosis] =
            await Promise.all([
                Appointment.countDocuments({ doctorId }),
                Appointment.countDocuments({
                    doctorId,
                    date: { $gte: today, $lt: tomorrow },
                }),
                Appointment.countDocuments({ doctorId, status: 'completed' }),
                Prescription.countDocuments({ doctorId }),
                DiagnosisLog.countDocuments({ doctorId }),
            ]);

        // Monthly appointments for this doctor
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

        const monthlyAppointments = await Appointment.aggregate([
            { $match: { doctorId: req.user._id, createdAt: { $gte: sixMonthsAgo } } },
            {
                $group: {
                    _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
                    count: { $sum: 1 },
                },
            },
            { $sort: { _id: 1 } },
        ]);

        res.json({
            success: true,
            data: {
                totalAppointments,
                todayAppointments,
                completedAppointments,
                totalPrescriptions,
                totalDiagnosis,
                monthlyAppointments,
            },
        });
    } catch (error) {
        console.error('DoctorAnalytics Error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

module.exports = { adminAnalytics, doctorAnalytics };

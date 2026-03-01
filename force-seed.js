require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

const MONGO_URI = process.env.MONGO_URI || 'mongodb+srv://AhmedHashmi:lRQSuc2h7jbf77r5@cluster0.r7yo0xw.mongodb.net/?appName=Cluster0';

mongoose.connect(MONGO_URI)
    .then(async () => {
        console.log('Connected to DB');
        const existingAdmin = await User.findOne({ email: 'admin@mediflow.com' });
        if (existingAdmin) {
            console.log('Admin already exists. Deleting it to recreate it...');
            await User.deleteOne({ email: 'admin@mediflow.com' });
        }
        const admin = await User.create({
            name: 'Admin User',
            email: 'admin@mediflow.com',
            password: 'Admin@123',
            role: 'admin',
            plan: 'pro',
            isActive: true
        });
        console.log('Created Admin:', admin.email);
        const isValid = await admin.comparePassword('Admin@123');
        console.log('Password valid immediately after create?', isValid);
        process.exit(0);
    })
    .catch(err => {
        console.error('Mongoose connection error:', err);
        process.exit(1);
    });

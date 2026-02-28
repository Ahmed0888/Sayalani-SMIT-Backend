/**
 * MediFlow – Seed Admin User
 * Run: node seed.js
 */
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const connectDB = require('./config/db');

const seedAdmin = async () => {
    try {
        await connectDB();

        const existingAdmin = await User.findOne({ email: 'admin@mediflow.com' });

        if (existingAdmin) {
            console.log('⚠️  Admin user already exists. Skipping seed.');
            process.exit(0);
        }

        const admin = await User.create({
            name: 'Admin User',
            email: 'admin@mediflow.com',
            password: 'Admin@123',
            role: 'admin',
            plan: 'pro',
        });

        console.log('✅ Admin user created successfully!');
        console.log(`   Email: ${admin.email}`);
        console.log(`   Password: Admin@123`);
        console.log(`   Role: ${admin.role}`);
        console.log(`   Plan: ${admin.plan}`);

        process.exit(0);
    } catch (error) {
        console.error('❌ Seed Error:', error.message);
        process.exit(1);
    }
};

seedAdmin();

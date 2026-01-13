import mongoose from 'mongoose';
import AdminModel from '../Model/Admin';
import passwordHash from 'password-hash';
import { configDotenv } from 'dotenv';

configDotenv();

const createSuperAdmin = async () => {
    try {
        // Connect to MongoDB
        await mongoose.connect(process.env.MONGO_URL || 'mongodb://localhost:27017/job-portal');
        console.log('Connected to MongoDB');

        // Check if Super Admin already exists
        const existingSuperAdmin = await AdminModel.findOne({ adminType: 'super-admin' });

        if (existingSuperAdmin) {
            console.log('Super Admin already exists:', existingSuperAdmin.email);
            return;
        }

        // Create Super Admin
        const superAdminData = {
            firstName: 'Super',
            lastName: 'Admin',
            email: 'superadmin@jobportal.com',
            password: passwordHash.generate('superadmin123', { saltLength: 10 }),
            phoneNumber: '+1234567890',
            adminType: 'super-admin' as const,
            allowedFeatures: [], // Super admin has all features by default
            isActive: true,
            isVerified: true,
            status: 'active' as const
        };

        const superAdmin = new AdminModel(superAdminData);
        await superAdmin.save();

        console.log('Super Admin created successfully!');
        console.log('Email:', superAdminData.email);
        console.log('Password: superadmin123');
        console.log('Please change the password after first login.');
    } catch (error) {
        console.error('Error creating Super Admin:', error);
    } finally {
        await mongoose.disconnect();
        console.log('Disconnected from MongoDB');
    }
};

// Run the script
createSuperAdmin();

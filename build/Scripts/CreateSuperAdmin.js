"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const Admin_1 = __importDefault(require("../Model/Admin"));
const password_hash_1 = __importDefault(require("password-hash"));
const dotenv_1 = require("dotenv");
(0, dotenv_1.configDotenv)();
const createSuperAdmin = () => __awaiter(void 0, void 0, void 0, function* () {
    try {
        // Connect to MongoDB
        yield mongoose_1.default.connect(process.env.MONGO_URL || 'mongodb://localhost:27017/job-portal');
        console.log('Connected to MongoDB');
        // Check if Super Admin already exists
        const existingSuperAdmin = yield Admin_1.default.findOne({ adminType: 'super-admin' });
        if (existingSuperAdmin) {
            console.log('Super Admin already exists:', existingSuperAdmin.email);
            return;
        }
        // Create Super Admin
        const superAdminData = {
            firstName: 'Super',
            lastName: 'Admin',
            email: 'superadmin@jobportal.com',
            password: password_hash_1.default.generate('superadmin123', { saltLength: 10 }),
            phoneNumber: '+1234567890',
            adminType: 'super-admin',
            allowedFeatures: [], // Super admin has all features by default
            isActive: true,
            isVerified: true,
            status: 'active'
        };
        const superAdmin = new Admin_1.default(superAdminData);
        yield superAdmin.save();
        console.log('Super Admin created successfully!');
        console.log('Email:', superAdminData.email);
        console.log('Password: superadmin123');
        console.log('Please change the password after first login.');
    }
    catch (error) {
        console.error('Error creating Super Admin:', error);
    }
    finally {
        yield mongoose_1.default.disconnect();
        console.log('Disconnected from MongoDB');
    }
});
// Run the script
createSuperAdmin();

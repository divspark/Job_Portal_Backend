import mongoose, { Document, Schema } from 'mongoose';
import { AdminModelType } from '../Lib/DataTypes/Models/Admin';
import passwordHash from 'password-hash';

const AdminSchema = new Schema<AdminModelType<Document>>(
    {
        // Basic Information
        firstName: {
            type: String,
            required: true
        },
        lastName: {
            type: String,
            required: true
        },
        email: {
            type: String,
            required: true,
            unique: true
        },
        password: {
            type: String,
            required: true
        },
        profileImage: {
            type: String,
            default: 'https://e7.pngegg.com/pngimages/867/694/png-clipart-user-profile-default-computer-icons-network-video-recorder-avatar-cartoon-maker-blue-text.png'
        },
        phoneNumber: {
            type: String,
            required: true
        },

        // Admin Type & Permissions
        adminType: {
            type: String,
            enum: ['super-admin', 'admin'],
            required: true
        },
        
        // Feature Permissions (only for regular admins, super-admin has all)
        allowedFeatures: [{
            type: String,
            enum: [
                'user-management',
                'recruiter-management', 
                'trainer-management',
                'jobseeker-management',
                'referee-management',
                'corporate-management',
                'job-management',
                'training-management',
                'application-management',
                'analytics-dashboard',
                'reports-generation',
                'system-settings',
                'admin-management',
                'content-management',
                'notification-management',
                'billing-management'
            ]
        }],

        // Admin Status
        isActive: {
            type: Boolean,
            default: true
        },
        isVerified: {
            type: Boolean,
            default: false
        },
        lastLoginAt: {
            type: Date
        },

        // Created by Super Admin (for regular admins)
        createdBy: {
            type: Schema.Types.ObjectId,
            ref: 'Admin'
        },

        // System fields
        token: String,
        status: {
            type: String,
            enum: ['active', 'inactive', 'suspended'],
            default: 'active'
        }
    },
    { 
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true }
    }
);

AdminSchema.methods.comparePassword = function (candidatePassword: string): boolean {
    return passwordHash.verify(candidatePassword, this.password);
};

// Check if admin has specific feature permission
AdminSchema.methods.hasFeature = function (feature: string): boolean {
    if (this.adminType === 'super-admin') {
        return true; // Super admin has all features
    }
    return this.allowedFeatures.includes(feature);
};

// Get all available features for admin type
AdminSchema.methods.getAllowedFeatures = function (): string[] {
    if (this.adminType === 'super-admin') {
        return [
            'user-management',
            'recruiter-management', 
            'trainer-management',
            'jobseeker-management',
            'referee-management',
            'corporate-management',
            'job-management',
            'training-management',
            'application-management',
            'analytics-dashboard',
            'reports-generation',
            'system-settings',
            'admin-management',
            'content-management',
            'notification-management',
            'billing-management'
        ];
    }
    return this.allowedFeatures;
};

const AdminModel = mongoose.model<AdminModelType<Document>>('Admin', AdminSchema);
export default AdminModel;

import mongoose from 'mongoose';

export type AdminFeatureType = 
    | 'user-management'
    | 'recruiter-management' 
    | 'trainer-management'
    | 'jobseeker-management'
    | 'referee-management'
    | 'corporate-management'
    | 'job-management'
    | 'training-management'
    | 'application-management'
    | 'analytics-dashboard'
    | 'reports-generation'
    | 'system-settings'
    | 'admin-management'
    | 'content-management'
    | 'notification-management'
    | 'billing-management'
    | 'approval-management'
    | 'dropdown-management';

export type AdminType = 'super-admin' | 'admin';
export type AdminStatus = 'active' | 'inactive' | 'suspended';

export type AdminModelType<T> = T & {
    // Basic Information
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    profileImage?: string;
    phoneNumber: string;

    // Admin Type & Permissions
    adminType: AdminType;
    allowedFeatures: AdminFeatureType[];

    // Admin Status
    isActive: boolean;
    isVerified: boolean;
    lastLoginAt?: Date;

    // Created by Super Admin (for regular admins)
    createdBy?: mongoose.Types.ObjectId;

    // System fields
    token?: string;
    status: AdminStatus;

    // Timestamps
    createdAt: Date;
    updatedAt: Date;

    // Methods
    comparePassword?(candidatePassword: string): boolean;
    hasFeature?(feature: AdminFeatureType): boolean;
    getAllowedFeatures?(): AdminFeatureType[];
};

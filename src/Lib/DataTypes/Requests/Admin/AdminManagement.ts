import { AdminFeatureType, AdminType } from '../../../DataTypes/Models/Admin';

// Admin Login Request
export interface AdminLoginRequest {
    email: string;
    password: string;
}

// Create Admin Request (by Super Admin)
export interface CreateAdminRequest {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    phoneNumber: string;
    profileImage?: string;
    allowedFeatures: AdminFeatureType[];
    isVerified?: boolean;
}

// Update Admin Request (by Super Admin)
export interface UpdateAdminRequest {
    firstName?: string;
    lastName?: string;
    email?: string;
    password?: string;
    phoneNumber?: string;
    profileImage?: string;
    allowedFeatures?: AdminFeatureType[];
    isActive?: boolean;
    isVerified?: boolean;
    status?: 'active' | 'inactive' | 'suspended';
}

// Update Admin Profile Request (by Admin themselves)
export interface UpdateAdminProfileRequest {
    firstName?: string;
    lastName?: string;
    phoneNumber?: string;
    profileImage?: string;
}

// Change Password Request
export interface ChangePasswordRequest {
    currentPassword: string;
    newPassword: string;
}

// Admin List Query Request
export interface AdminListRequest {
    page?: number;
    limit?: number;
    adminType?: AdminType;
    status?: 'active' | 'inactive' | 'suspended';
    search?: string;
    sortBy?: 'createdAt' | 'lastLoginAt' | 'firstName';
    sortOrder?: 'asc' | 'desc';
}

// Delete Admin Request (by Super Admin)
export interface DeleteAdminRequest {
    // No body parameters needed, just the admin ID in the URL
}

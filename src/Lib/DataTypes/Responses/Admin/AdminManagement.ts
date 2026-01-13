import { AdminFeatureType, AdminType, AdminStatus } from '../../../DataTypes/Models/Admin';

// Base Admin Response
export interface AdminBaseResponse {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    profileImage?: string;
    phoneNumber: string;
    adminType: AdminType;
    allowedFeatures: AdminFeatureType[];
    isActive: boolean;
    isVerified: boolean;
    lastLoginAt?: string;
    createdBy?: string;
    status: AdminStatus;
    createdAt: string;
    updatedAt: string;
}

// Admin Login Response
export interface AdminLoginResponse extends AdminBaseResponse {
    token: string;
    message: string;
    isSuperAdmin: boolean;
    availableFeatures: AdminFeatureType[];
}

// Create Admin Response
export interface CreateAdminResponse {
    admin: AdminBaseResponse;
    message: string;
}

// Update Admin Response
export interface UpdateAdminResponse {
    admin: AdminBaseResponse;
    message: string;
}

// Admin Profile Response
export interface AdminProfileResponse extends AdminBaseResponse {
    // Additional profile-specific fields if needed
}

// Admin List Response
export interface AdminListResponse {
    admins: AdminBaseResponse[];
    pagination: {
        currentPage: number;
        totalPages: number;
        totalAdmins: number;
        hasNextPage: boolean;
        hasPrevPage: boolean;
    };
}

// Admin Stats Response
export interface AdminStatsResponse {
    totalAdmins: number;
    superAdmins: number;
    regularAdmins: number;
    activeAdmins: number;
    inactiveAdmins: number;
    suspendedAdmins: number;
    recentLogins: AdminBaseResponse[];
}

// Feature Permission Response
export interface FeaturePermissionResponse {
    hasAccess: boolean;
    feature: AdminFeatureType;
    adminType: AdminType;
    message?: string;
}

// All Features Response
export interface AllFeaturesResponse {
    availableFeatures: {
        feature: AdminFeatureType;
        description: string;
        category: string;
    }[];
}

// Delete Admin Response
export interface DeleteAdminResponse {
    deletedAdmin: {
        _id: string;
        firstName: string;
        lastName: string;
        email: string;
        adminType: AdminType;
        status: AdminStatus;
    };
    message: string;
}

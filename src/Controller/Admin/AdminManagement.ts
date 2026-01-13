import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { InputValidator, dbError } from '../../Lib/Utils/ErrorHandler';
import { ResponseCode } from '../../Lib/Utils/ResponseCode';
import { Res } from '../../Lib/DataTypes/Common';
import AdminModel from '../../Model/Admin';
import passwordHash from 'password-hash';
import jwt from 'jsonwebtoken';
import {
    AdminLoginRequest,
    CreateAdminRequest,
    UpdateAdminRequest,
    UpdateAdminProfileRequest,
    ChangePasswordRequest,
    AdminListRequest,
    DeleteAdminRequest
} from '../../Lib/DataTypes/Requests/Admin/AdminManagement';
import {
    AdminLoginResponse,
    CreateAdminResponse,
    UpdateAdminResponse,
    AdminProfileResponse,
    AdminListResponse,
    AdminStatsResponse,
    FeaturePermissionResponse,
    AllFeaturesResponse,
    DeleteAdminResponse
} from '../../Lib/DataTypes/Responses/Admin/AdminManagement';
import { AdminModelType, AdminFeatureType } from '../../Lib/DataTypes/Models/Admin';

// Helper function to create JWT token
const createToken = (data: Record<string, any>): string => {
    return jwt.sign(data, process.env.JWT_SECRET ?? '', { expiresIn: '24h' });
};

// All available features with descriptions
const ALL_FEATURES: { feature: AdminFeatureType; description: string; category: string }[] = [
    { feature: 'user-management', description: 'Manage regular users', category: 'User Management' },
    { feature: 'recruiter-management', description: 'Manage recruiters and their profiles', category: 'User Management' },
    { feature: 'trainer-management', description: 'Manage trainers and their profiles', category: 'User Management' },
    { feature: 'jobseeker-management', description: 'Manage job seekers and their profiles', category: 'User Management' },
    { feature: 'referee-management', description: 'Manage referees and their profiles', category: 'User Management' },
    { feature: 'corporate-management', description: 'Manage corporate accounts', category: 'User Management' },
    { feature: 'job-management', description: 'Manage job postings', category: 'Content Management' },
    { feature: 'training-management', description: 'Manage training programs', category: 'Content Management' },
    { feature: 'application-management', description: 'Manage job and training applications', category: 'Content Management' },
    { feature: 'approval-management', description: 'Review and approve/reject submissions', category: 'Content Management' },
    { feature: 'analytics-dashboard', description: 'Access analytics and dashboard data', category: 'Analytics' },
    { feature: 'reports-generation', description: 'Generate various reports', category: 'Analytics' },
    { feature: 'system-settings', description: 'Configure system settings', category: 'System' },
    { feature: 'admin-management', description: 'Manage other admins', category: 'System' },
    { feature: 'content-management', description: 'Manage website content', category: 'Content Management' },
    { feature: 'notification-management', description: 'Manage system notifications', category: 'System' },
    { feature: 'billing-management', description: 'Manage billing and payments', category: 'System' },
    { feature: 'dropdown-management', description: 'Manage dynamic dropdown lists', category: 'Content Management' }
];

// Helper function to format admin response
const formatAdminResponse = (admin: any): any => ({
    _id: admin._id.toString(),
    firstName: admin.firstName,
    lastName: admin.lastName,
    email: admin.email,
    profileImage: admin.profileImage,
    phoneNumber: admin.phoneNumber,
    adminType: admin.adminType,
    allowedFeatures: admin.allowedFeatures,
    isActive: admin.isActive,
    isVerified: admin.isVerified,
    lastLoginAt: admin.lastLoginAt?.toISOString(),
    createdBy: admin.createdBy?.toString(),
    status: admin.status,
    createdAt: admin.createdAt.toISOString(),
    updatedAt: admin.updatedAt.toISOString()
});

// Unified Admin Login (for both Super Admin and Admin)
const login = (
    req: Request<any, any, AdminLoginRequest>,
    res: Response<Res<AdminLoginResponse>>
): void => {
    InputValidator(req.body, {
        email: 'required|email',
        password: 'required|string'
    })
        .then(() => {
            const { email, password } = req.body;

            AdminModel.findOne({ email })
                .then((admin) => {
                    if (!admin || !admin.comparePassword || !admin.comparePassword(password)) {
                        res.status(ResponseCode.AUTH_ERROR).json({
                            status: false,
                            message: 'Invalid email or password'
                        });
                        return;
                    }

                    if (!admin.isActive) {
                        res.status(ResponseCode.AUTH_ERROR).json({
                            status: false,
                            message: 'Account is deactivated. Please contact Super Admin.'
                        });
                        return;
                    }

                    // Generate new token
                    const token = createToken({
                        _id: admin._id,
                        email: admin.email,
                        adminType: admin.adminType,
                        allowedFeatures: admin.getAllowedFeatures?.() || []
                    });

                    // Update last login and token
                    admin.lastLoginAt = new Date();
                    admin.token = token;
                    admin.save();

                    const isSuperAdmin = admin.adminType === 'super-admin';
                    const availableFeatures = admin.getAllowedFeatures?.() || [];
                    const adminResponse = formatAdminResponse(admin);

                    const response: Res<AdminLoginResponse> = {
                        status: true,
                        message: `Login successful. Welcome ${isSuperAdmin ? 'Super Admin' : 'Admin'}!`,
                        data: {
                            ...adminResponse,
                            token,
                            message: `Welcome ${admin.firstName}! You have ${availableFeatures.length} feature(s) available.`,
                            isSuperAdmin,
                            availableFeatures
                        }
                    };
                    res.status(ResponseCode.SUCCESS).json(response);
                })
                .catch((error) => dbError(error, res));
        })
        .catch((error) => {
            res.status(ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: error
            });
        });
};

// Create Admin (Super Admin only)
const createAdmin = (
    req: Request<any, any, CreateAdminRequest>,
    res: Response<Res<CreateAdminResponse>>
): void => {
    const currentAdmin = req.User;
    
    // Check if current admin is Super Admin
    if (!currentAdmin || currentAdmin.adminType !== 'super-admin') {
        res.status(ResponseCode.AUTH_ERROR).json({
            status: false,
            message: 'Only Super Admin can create new admins'
        });
        return;
    }

    InputValidator(req.body, {
        firstName: 'required|string',
        lastName: 'required|string',
        email: 'required|email',
        password: 'required|string|minLength:8',
        phoneNumber: 'required|string',
        profileImage: 'string',
        allowedFeatures: 'required|array',
        isVerified: 'boolean'
    })
        .then(() => {
            // Check if admin already exists
            AdminModel.findOne({ email: req.body.email })
                .then((existingAdmin) => {
                    if (existingAdmin) {
                        res.status(ResponseCode.DUPLICATE_KEY_ERROR).json({
                            status: false,
                            message: 'Admin with this email already exists'
                        });
                        return;
                    }

                    // Create new admin
                    const adminId = new mongoose.Types.ObjectId();
                    const adminData: AdminModelType<{ _id: mongoose.Types.ObjectId }> = {
                        _id: adminId,
                        firstName: req.body.firstName,
                        lastName: req.body.lastName,
                        email: req.body.email,
                        password: passwordHash.generate(req.body.password, { saltLength: 10 }),
                        phoneNumber: req.body.phoneNumber,
                        profileImage: req.body.profileImage,
                        adminType: 'admin',
                        allowedFeatures: req.body.allowedFeatures,
                        isActive: true,
                        isVerified: req.body.isVerified || false,
                        createdBy: new mongoose.Types.ObjectId(currentAdmin._id),
                        status: 'active',
                        createdAt: new Date(),
                        updatedAt: new Date()
                    };

                    const adminModel = new AdminModel(adminData);

                    adminModel.save()
                        .then(() => {
                            const response: Res<CreateAdminResponse> = {
                                status: true,
                                message: 'Admin created successfully',
                                data: {
                                    admin: formatAdminResponse(adminData),
                                    message: `Admin ${adminData.firstName} ${adminData.lastName} created with ${adminData.allowedFeatures.length} features`
                                }
                            };
                            res.status(ResponseCode.SUCCESS).json(response);
                        })
                        .catch((error) => dbError(error, res));
                })
                .catch((error) => dbError(error, res));
        })
        .catch((error) => {
            res.status(ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: error
            });
        });
};

// Get All Admins (Super Admin only)
const getAllAdmins = (
    req: Request<any, any, any, AdminListRequest>,
    res: Response<Res<AdminListResponse>>
): void => {
    const currentAdmin = req.User;
    
    // Check if current admin is Super Admin
    if (!currentAdmin || currentAdmin.adminType !== 'super-admin') {
        res.status(ResponseCode.AUTH_ERROR).json({
            status: false,
            message: 'Only Super Admin can view all admins'
        });
        return;
    }

    const page = parseInt(String(req.query.page || '1')) || 1;
    const limit = parseInt(String(req.query.limit || '10')) || 10;
    const skip = (page - 1) * limit;

    // Build filter query
    const filter: any = {};
    if (req.query.adminType) filter.adminType = req.query.adminType;
    if (req.query.status) filter.status = req.query.status;
    if (req.query.search) {
        filter.$or = [
            { firstName: { $regex: req.query.search, $options: 'i' } },
            { lastName: { $regex: req.query.search, $options: 'i' } },
            { email: { $regex: req.query.search, $options: 'i' } }
        ];
    }

    // Build sort query
    const sortBy = req.query.sortBy || 'createdAt';
    const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;
    const sort: any = {};
    sort[sortBy] = sortOrder;

    Promise.all([
        AdminModel.find(filter)
            .sort(sort)
            .skip(skip)
            .limit(limit)
            .populate('createdBy', 'firstName lastName email')
            .select('-password -token'),
        AdminModel.countDocuments(filter)
    ])
        .then(([admins, totalAdmins]) => {
            const totalPages = Math.ceil(totalAdmins / limit);
            
            const response: Res<AdminListResponse> = {
                status: true,
                message: 'Admins retrieved successfully',
                data: {
                    admins: admins.map(admin => formatAdminResponse(admin)),
                    pagination: {
                        currentPage: page,
                        totalPages,
                        totalAdmins,
                        hasNextPage: page < totalPages,
                        hasPrevPage: page > 1
                    }
                }
            };
            res.status(ResponseCode.SUCCESS).json(response);
        })
        .catch((error) => dbError(error, res));
};

// Update Admin (Super Admin only)
const updateAdmin = (
    req: Request<{ id: string }, any, UpdateAdminRequest>,
    res: Response<Res<UpdateAdminResponse>>
): void => {
    const currentAdmin = req.User;
    
    // Check if current admin is Super Admin
    if (!currentAdmin || currentAdmin.adminType !== 'super-admin') {
        res.status(ResponseCode.AUTH_ERROR).json({
            status: false,
            message: 'Only Super Admin can update admins'
        });
        return;
    }

    const adminId = req.params.id;
    
    AdminModel.findById(adminId)
        .then((admin) => {
            if (!admin) {
                res.status(ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Admin not found'
                });
                return;
            }

            // Don't allow updating Super Admin
            if (admin.adminType === 'super-admin') {
                res.status(ResponseCode.AUTH_ERROR).json({
                    status: false,
                    message: 'Cannot update Super Admin'
                });
                return;
            }

            // Update admin
            const updateData = { ...req.body };
            
            // Hash password if provided
            if (updateData.password) {
                updateData.password = passwordHash.generate(updateData.password);
            }
            
            AdminModel.findByIdAndUpdate(adminId, updateData, { new: true })
                .select('-password -token')
                .then((updatedAdmin) => {
                    if (!updatedAdmin) {
                        res.status(ResponseCode.NOT_FOUND_ERROR).json({
                            status: false,
                            message: 'Failed to update admin'
                        });
                        return;
                    }

                    const response: Res<UpdateAdminResponse> = {
                        status: true,
                        message: 'Admin updated successfully',
                        data: {
                            admin: formatAdminResponse(updatedAdmin),
                            message: `Admin ${updatedAdmin.firstName} ${updatedAdmin.lastName} updated successfully`
                        }
                    };
                    res.status(ResponseCode.SUCCESS).json(response);
                })
                .catch((error) => dbError(error, res));
        })
        .catch((error) => dbError(error, res));
};

// Get Admin Profile
const getProfile = (
    req: Request,
    res: Response<Res<AdminProfileResponse>>
): void => {
    const adminId = req.User?._id;
    
    if (!adminId) {
        res.status(ResponseCode.AUTH_ERROR).json({
            status: false,
            message: 'Authentication required'
        });
        return;
    }

    AdminModel.findById(adminId)
        .select('-password -token')
        .then((admin) => {
            if (!admin) {
                res.status(ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Admin not found'
                });
                return;
            }

            const response: Res<AdminProfileResponse> = {
                status: true,
                message: 'Profile retrieved successfully',
                data: formatAdminResponse(admin)
            };
            res.status(ResponseCode.SUCCESS).json(response);
        })
        .catch((error) => dbError(error, res));
};

// Update Admin Profile (by Admin themselves)
const updateProfile = (
    req: Request<any, any, UpdateAdminProfileRequest>,
    res: Response<Res<AdminProfileResponse>>
): void => {
    const adminId = req.User?._id;
    
    if (!adminId) {
        res.status(ResponseCode.AUTH_ERROR).json({
            status: false,
            message: 'Authentication required'
        });
        return;
    }

    InputValidator(req.body, {
        firstName: 'string',
        lastName: 'string',
        phoneNumber: 'string',
        profileImage: 'string'
    })
        .then(() => {
            const updateData = { ...req.body };
            AdminModel.findByIdAndUpdate(adminId, updateData, { new: true })
                .select('-password -token')
                .then((updatedAdmin) => {
                    if (!updatedAdmin) {
                        res.status(ResponseCode.NOT_FOUND_ERROR).json({
                            status: false,
                            message: 'Failed to update profile'
                        });
                        return;
                    }

                    const response: Res<AdminProfileResponse> = {
                        status: true,
                        message: 'Profile updated successfully',
                        data: formatAdminResponse(updatedAdmin)
                    };
                    res.status(ResponseCode.SUCCESS).json(response);
                })
                .catch((error) => dbError(error, res));
        })
        .catch((error) => {
            res.status(ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: error
            });
        });
};

// Get Admin Statistics (Super Admin only)
const getAdminStats = (
    req: Request,
    res: Response<Res<AdminStatsResponse>>
): void => {
    const currentAdmin = req.User;
    
    // Check if current admin is Super Admin
    if (!currentAdmin || currentAdmin.adminType !== 'super-admin') {
        res.status(ResponseCode.AUTH_ERROR).json({
            status: false,
            message: 'Only Super Admin can view statistics'
        });
        return;
    }

    Promise.all([
        AdminModel.countDocuments(),
        AdminModel.countDocuments({ adminType: 'super-admin' }),
        AdminModel.countDocuments({ adminType: 'admin' }),
        AdminModel.countDocuments({ isActive: true }),
        AdminModel.countDocuments({ isActive: false }),
        AdminModel.countDocuments({ status: 'suspended' }),
        AdminModel.find()
            .sort({ lastLoginAt: -1 })
            .limit(5)
            .select('-password -token')
    ])
        .then(([totalAdmins, superAdmins, regularAdmins, activeAdmins, inactiveAdmins, suspendedAdmins, recentLogins]) => {
            const response: Res<AdminStatsResponse> = {
                status: true,
                message: 'Admin statistics retrieved successfully',
                data: {
                    totalAdmins,
                    superAdmins,
                    regularAdmins,
                    activeAdmins,
                    inactiveAdmins,
                    suspendedAdmins,
                    recentLogins: recentLogins.map(admin => formatAdminResponse(admin))
                }
            };
            res.status(ResponseCode.SUCCESS).json(response);
        })
        .catch((error) => dbError(error, res));
};

// Check Feature Permission
const checkFeaturePermission = (
    req: Request<{ feature: string }>,
    res: Response<Res<FeaturePermissionResponse>>
): void => {
    const admin = req.User;
    const feature = req.params.feature as AdminFeatureType;
    
    if (!admin) {
        res.status(ResponseCode.AUTH_ERROR).json({
            status: false,
            message: 'Authentication required'
        });
        return;
    }

    AdminModel.findById(admin._id)
        .then((adminDoc) => {
            if (!adminDoc) {
                res.status(ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Admin not found'
                });
                return;
            }

            const hasAccess = adminDoc.hasFeature?.(feature) || false;
            
            const response: Res<FeaturePermissionResponse> = {
                status: true,
                message: hasAccess ? 'Access granted' : 'Access denied',
                data: {
                    hasAccess,
                    feature,
                    adminType: adminDoc.adminType,
                    message: hasAccess 
                        ? `You have access to ${feature}` 
                        : `You don't have permission to access ${feature}`
                }
            };
            res.status(ResponseCode.SUCCESS).json(response);
        })
        .catch((error) => dbError(error, res));
};

// Get All Available Features
const getAllFeatures = (
    req: Request,
    res: Response<Res<AllFeaturesResponse>>
): void => {
    const response: Res<AllFeaturesResponse> = {
        status: true,
        message: 'Available features retrieved successfully',
        data: {
            availableFeatures: ALL_FEATURES
        }
    };
    res.status(ResponseCode.SUCCESS).json(response);
};

// Delete Admin (Super Admin only)
const deleteAdmin = (
    req: Request<{ id: string }, any, DeleteAdminRequest>,
    res: Response<Res<DeleteAdminResponse>>
): void => {
    const currentAdmin = req.User;
    
    // Check if current admin is Super Admin
    if (!currentAdmin || currentAdmin.adminType !== 'super-admin') {
        res.status(ResponseCode.AUTH_ERROR).json({
            status: false,
            message: 'Only Super Admin can delete admins'
        });
        return;
    }

    const adminId = req.params.id;
    
    // Prevent Super Admin from deleting themselves
    if (currentAdmin._id.toString() === adminId) {
        res.status(ResponseCode.AUTH_ERROR).json({
            status: false,
            message: 'Cannot delete your own account'
        });
        return;
    }
    
    AdminModel.findById(adminId)
        .then((admin) => {
            if (!admin) {
                res.status(ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Admin not found'
                });
                return;
            }

            // Don't allow deleting Super Admin
            if (admin.adminType === 'super-admin') {
                res.status(ResponseCode.AUTH_ERROR).json({
                    status: false,
                    message: 'Cannot delete Super Admin'
                });
                return;
            }

            // Delete the admin
            AdminModel.findByIdAndDelete(adminId)
                .then((deletedAdmin) => {
                    if (!deletedAdmin) {
                        res.status(ResponseCode.NOT_FOUND_ERROR).json({
                            status: false,
                            message: 'Failed to delete admin'
                        });
                        return;
                    }

                    const response: Res<DeleteAdminResponse> = {
                        status: true,
                        message: 'Admin deleted successfully',
                        data: {
                            deletedAdmin: {
                                _id: (deletedAdmin._id as mongoose.Types.ObjectId).toString(),
                                firstName: deletedAdmin.firstName,
                                lastName: deletedAdmin.lastName,
                                email: deletedAdmin.email,
                                adminType: deletedAdmin.adminType,
                                status: deletedAdmin.status
                            },
                            message: `Admin ${deletedAdmin.firstName} ${deletedAdmin.lastName} has been permanently deleted`
                        }
                    };
                    res.status(ResponseCode.SUCCESS).json(response);
                })
                .catch((error) => dbError(error, res));
        })
        .catch((error) => dbError(error, res));
};

const AdminManagementController = {
    login,
    createAdmin,
    getAllAdmins,
    updateAdmin,
    deleteAdmin,
    getProfile,
    updateProfile,
    getAdminStats,
    checkFeaturePermission,
    getAllFeatures
};

export default AdminManagementController;
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const ErrorHandler_1 = require("../../Lib/Utils/ErrorHandler");
const ResponseCode_1 = require("../../Lib/Utils/ResponseCode");
const Admin_1 = __importDefault(require("../../Model/Admin"));
const password_hash_1 = __importDefault(require("password-hash"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
// Helper function to create JWT token
const createToken = (data) => {
    var _a;
    return jsonwebtoken_1.default.sign(data, (_a = process.env.JWT_SECRET) !== null && _a !== void 0 ? _a : '', { expiresIn: '24h' });
};
// All available features with descriptions
const ALL_FEATURES = [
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
const formatAdminResponse = (admin) => {
    var _a, _b;
    return ({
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
        lastLoginAt: (_a = admin.lastLoginAt) === null || _a === void 0 ? void 0 : _a.toISOString(),
        createdBy: (_b = admin.createdBy) === null || _b === void 0 ? void 0 : _b.toString(),
        status: admin.status,
        createdAt: admin.createdAt.toISOString(),
        updatedAt: admin.updatedAt.toISOString()
    });
};
// Unified Admin Login (for both Super Admin and Admin)
const login = (req, res) => {
    (0, ErrorHandler_1.InputValidator)(req.body, {
        email: 'required|email',
        password: 'required|string'
    })
        .then(() => {
        const { email, password } = req.body;
        Admin_1.default.findOne({ email })
            .then((admin) => {
            var _a, _b;
            if (!admin || !admin.comparePassword || !admin.comparePassword(password)) {
                res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
                    status: false,
                    message: 'Invalid email or password'
                });
                return;
            }
            if (!admin.isActive) {
                res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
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
                allowedFeatures: ((_a = admin.getAllowedFeatures) === null || _a === void 0 ? void 0 : _a.call(admin)) || []
            });
            // Update last login and token
            admin.lastLoginAt = new Date();
            admin.token = token;
            admin.save();
            const isSuperAdmin = admin.adminType === 'super-admin';
            const availableFeatures = ((_b = admin.getAllowedFeatures) === null || _b === void 0 ? void 0 : _b.call(admin)) || [];
            const adminResponse = formatAdminResponse(admin);
            const response = {
                status: true,
                message: `Login successful. Welcome ${isSuperAdmin ? 'Super Admin' : 'Admin'}!`,
                data: Object.assign(Object.assign({}, adminResponse), { token, message: `Welcome ${admin.firstName}! You have ${availableFeatures.length} feature(s) available.`, isSuperAdmin,
                    availableFeatures })
            };
            res.status(ResponseCode_1.ResponseCode.SUCCESS).json(response);
        })
            .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
    })
        .catch((error) => {
        res.status(ResponseCode_1.ResponseCode.VALIDATION_ERROR).json({
            status: false,
            message: error
        });
    });
};
// Create Admin (Super Admin only)
const createAdmin = (req, res) => {
    const currentAdmin = req.User;
    // Check if current admin is Super Admin
    if (!currentAdmin || currentAdmin.adminType !== 'super-admin') {
        res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
            status: false,
            message: 'Only Super Admin can create new admins'
        });
        return;
    }
    (0, ErrorHandler_1.InputValidator)(req.body, {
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
        Admin_1.default.findOne({ email: req.body.email })
            .then((existingAdmin) => {
            if (existingAdmin) {
                res.status(ResponseCode_1.ResponseCode.DUPLICATE_KEY_ERROR).json({
                    status: false,
                    message: 'Admin with this email already exists'
                });
                return;
            }
            // Create new admin
            const adminId = new mongoose_1.default.Types.ObjectId();
            const adminData = {
                _id: adminId,
                firstName: req.body.firstName,
                lastName: req.body.lastName,
                email: req.body.email,
                password: password_hash_1.default.generate(req.body.password, { saltLength: 10 }),
                phoneNumber: req.body.phoneNumber,
                profileImage: req.body.profileImage,
                adminType: 'admin',
                allowedFeatures: req.body.allowedFeatures,
                isActive: true,
                isVerified: req.body.isVerified || false,
                createdBy: new mongoose_1.default.Types.ObjectId(currentAdmin._id),
                status: 'active',
                createdAt: new Date(),
                updatedAt: new Date()
            };
            const adminModel = new Admin_1.default(adminData);
            adminModel.save()
                .then(() => {
                const response = {
                    status: true,
                    message: 'Admin created successfully',
                    data: {
                        admin: formatAdminResponse(adminData),
                        message: `Admin ${adminData.firstName} ${adminData.lastName} created with ${adminData.allowedFeatures.length} features`
                    }
                };
                res.status(ResponseCode_1.ResponseCode.SUCCESS).json(response);
            })
                .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
        })
            .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
    })
        .catch((error) => {
        res.status(ResponseCode_1.ResponseCode.VALIDATION_ERROR).json({
            status: false,
            message: error
        });
    });
};
// Get All Admins (Super Admin only)
const getAllAdmins = (req, res) => {
    const currentAdmin = req.User;
    // Check if current admin is Super Admin
    if (!currentAdmin || currentAdmin.adminType !== 'super-admin') {
        res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
            status: false,
            message: 'Only Super Admin can view all admins'
        });
        return;
    }
    const page = parseInt(String(req.query.page || '1')) || 1;
    const limit = parseInt(String(req.query.limit || '10')) || 10;
    const skip = (page - 1) * limit;
    // Build filter query
    const filter = {};
    if (req.query.adminType)
        filter.adminType = req.query.adminType;
    if (req.query.status)
        filter.status = req.query.status;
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
    const sort = {};
    sort[sortBy] = sortOrder;
    Promise.all([
        Admin_1.default.find(filter)
            .sort(sort)
            .skip(skip)
            .limit(limit)
            .populate('createdBy', 'firstName lastName email')
            .select('-password -token'),
        Admin_1.default.countDocuments(filter)
    ])
        .then(([admins, totalAdmins]) => {
        const totalPages = Math.ceil(totalAdmins / limit);
        const response = {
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
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json(response);
    })
        .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
};
// Update Admin (Super Admin only)
const updateAdmin = (req, res) => {
    const currentAdmin = req.User;
    // Check if current admin is Super Admin
    if (!currentAdmin || currentAdmin.adminType !== 'super-admin') {
        res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
            status: false,
            message: 'Only Super Admin can update admins'
        });
        return;
    }
    const adminId = req.params.id;
    Admin_1.default.findById(adminId)
        .then((admin) => {
        if (!admin) {
            res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Admin not found'
            });
            return;
        }
        // Don't allow updating Super Admin
        if (admin.adminType === 'super-admin') {
            res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
                status: false,
                message: 'Cannot update Super Admin'
            });
            return;
        }
        // Update admin
        const updateData = Object.assign({}, req.body);
        // Hash password if provided
        if (updateData.password) {
            updateData.password = password_hash_1.default.generate(updateData.password);
        }
        Admin_1.default.findByIdAndUpdate(adminId, updateData, { new: true })
            .select('-password -token')
            .then((updatedAdmin) => {
            if (!updatedAdmin) {
                res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Failed to update admin'
                });
                return;
            }
            const response = {
                status: true,
                message: 'Admin updated successfully',
                data: {
                    admin: formatAdminResponse(updatedAdmin),
                    message: `Admin ${updatedAdmin.firstName} ${updatedAdmin.lastName} updated successfully`
                }
            };
            res.status(ResponseCode_1.ResponseCode.SUCCESS).json(response);
        })
            .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
    })
        .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
};
// Get Admin Profile
const getProfile = (req, res) => {
    var _a;
    const adminId = (_a = req.User) === null || _a === void 0 ? void 0 : _a._id;
    if (!adminId) {
        res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
            status: false,
            message: 'Authentication required'
        });
        return;
    }
    Admin_1.default.findById(adminId)
        .select('-password -token')
        .then((admin) => {
        if (!admin) {
            res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Admin not found'
            });
            return;
        }
        const response = {
            status: true,
            message: 'Profile retrieved successfully',
            data: formatAdminResponse(admin)
        };
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json(response);
    })
        .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
};
// Update Admin Profile (by Admin themselves)
const updateProfile = (req, res) => {
    var _a;
    const adminId = (_a = req.User) === null || _a === void 0 ? void 0 : _a._id;
    if (!adminId) {
        res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
            status: false,
            message: 'Authentication required'
        });
        return;
    }
    (0, ErrorHandler_1.InputValidator)(req.body, {
        firstName: 'string',
        lastName: 'string',
        phoneNumber: 'string',
        profileImage: 'string'
    })
        .then(() => {
        const updateData = Object.assign({}, req.body);
        Admin_1.default.findByIdAndUpdate(adminId, updateData, { new: true })
            .select('-password -token')
            .then((updatedAdmin) => {
            if (!updatedAdmin) {
                res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Failed to update profile'
                });
                return;
            }
            const response = {
                status: true,
                message: 'Profile updated successfully',
                data: formatAdminResponse(updatedAdmin)
            };
            res.status(ResponseCode_1.ResponseCode.SUCCESS).json(response);
        })
            .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
    })
        .catch((error) => {
        res.status(ResponseCode_1.ResponseCode.VALIDATION_ERROR).json({
            status: false,
            message: error
        });
    });
};
// Get Admin Statistics (Super Admin only)
const getAdminStats = (req, res) => {
    const currentAdmin = req.User;
    // Check if current admin is Super Admin
    if (!currentAdmin || currentAdmin.adminType !== 'super-admin') {
        res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
            status: false,
            message: 'Only Super Admin can view statistics'
        });
        return;
    }
    Promise.all([
        Admin_1.default.countDocuments(),
        Admin_1.default.countDocuments({ adminType: 'super-admin' }),
        Admin_1.default.countDocuments({ adminType: 'admin' }),
        Admin_1.default.countDocuments({ isActive: true }),
        Admin_1.default.countDocuments({ isActive: false }),
        Admin_1.default.countDocuments({ status: 'suspended' }),
        Admin_1.default.find()
            .sort({ lastLoginAt: -1 })
            .limit(5)
            .select('-password -token')
    ])
        .then(([totalAdmins, superAdmins, regularAdmins, activeAdmins, inactiveAdmins, suspendedAdmins, recentLogins]) => {
        const response = {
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
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json(response);
    })
        .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
};
// Check Feature Permission
const checkFeaturePermission = (req, res) => {
    const admin = req.User;
    const feature = req.params.feature;
    if (!admin) {
        res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
            status: false,
            message: 'Authentication required'
        });
        return;
    }
    Admin_1.default.findById(admin._id)
        .then((adminDoc) => {
        var _a;
        if (!adminDoc) {
            res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Admin not found'
            });
            return;
        }
        const hasAccess = ((_a = adminDoc.hasFeature) === null || _a === void 0 ? void 0 : _a.call(adminDoc, feature)) || false;
        const response = {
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
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json(response);
    })
        .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
};
// Get All Available Features
const getAllFeatures = (req, res) => {
    const response = {
        status: true,
        message: 'Available features retrieved successfully',
        data: {
            availableFeatures: ALL_FEATURES
        }
    };
    res.status(ResponseCode_1.ResponseCode.SUCCESS).json(response);
};
// Delete Admin (Super Admin only)
const deleteAdmin = (req, res) => {
    const currentAdmin = req.User;
    // Check if current admin is Super Admin
    if (!currentAdmin || currentAdmin.adminType !== 'super-admin') {
        res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
            status: false,
            message: 'Only Super Admin can delete admins'
        });
        return;
    }
    const adminId = req.params.id;
    // Prevent Super Admin from deleting themselves
    if (currentAdmin._id.toString() === adminId) {
        res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
            status: false,
            message: 'Cannot delete your own account'
        });
        return;
    }
    Admin_1.default.findById(adminId)
        .then((admin) => {
        if (!admin) {
            res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Admin not found'
            });
            return;
        }
        // Don't allow deleting Super Admin
        if (admin.adminType === 'super-admin') {
            res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
                status: false,
                message: 'Cannot delete Super Admin'
            });
            return;
        }
        // Delete the admin
        Admin_1.default.findByIdAndDelete(adminId)
            .then((deletedAdmin) => {
            if (!deletedAdmin) {
                res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Failed to delete admin'
                });
                return;
            }
            const response = {
                status: true,
                message: 'Admin deleted successfully',
                data: {
                    deletedAdmin: {
                        _id: deletedAdmin._id.toString(),
                        firstName: deletedAdmin.firstName,
                        lastName: deletedAdmin.lastName,
                        email: deletedAdmin.email,
                        adminType: deletedAdmin.adminType,
                        status: deletedAdmin.status
                    },
                    message: `Admin ${deletedAdmin.firstName} ${deletedAdmin.lastName} has been permanently deleted`
                }
            };
            res.status(ResponseCode_1.ResponseCode.SUCCESS).json(response);
        })
            .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
    })
        .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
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
exports.default = AdminManagementController;

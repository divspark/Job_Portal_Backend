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
exports.activeAdminMiddleware = exports.allFeaturePermissionMiddleware = exports.anyFeaturePermissionMiddleware = exports.featurePermissionMiddleware = exports.superAdminMiddleware = exports.adminMiddleware = void 0;
const ResponseCode_1 = require("./ResponseCode");
const Admin_1 = __importDefault(require("../../Model/Admin"));
// Middleware to check if user is admin (super-admin or admin)
const adminMiddleware = (req, res, next) => {
    var _a;
    const authHeader = req.headers.authorization;
    if (!authHeader) {
        res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
            status: false,
            message: 'No credentials sent!'
        });
        return;
    }
    try {
        // Extract token from "Bearer <token>"
        const token = authHeader.split(' ')[1];
        if (!token) {
            res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
                status: false,
                message: 'Invalid token format'
            });
            return;
        }
        // Verify JWT token
        const jwt = require('jsonwebtoken');
        const decrypted = jwt.verify(token, (_a = process.env.JWT_SECRET) !== null && _a !== void 0 ? _a : '', { ignoreExpiration: true });
        // Check if token contains admin data (support both adminType and role)
        const adminType = decrypted.adminType || decrypted.role;
        if (!adminType ||
            (adminType !== 'super-admin' && adminType !== 'admin')) {
            res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
                status: false,
                message: 'Invalid admin token'
            });
            return;
        }
        // Attach admin info to request
        req.User = {
            _id: decrypted._id,
            email: decrypted.email,
            role: adminType,
            adminType: adminType,
            allowedFeatures: decrypted.allowedFeatures || []
        };
        next();
    }
    catch (error) {
        console.log('Admin middleware error:', error);
        res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
            status: false,
            message: 'Auth error!'
        });
    }
};
exports.adminMiddleware = adminMiddleware;
// Middleware to check if user is Super Admin only
const superAdminMiddleware = (req, res, next) => {
    const currentAdmin = req.User;
    if (!currentAdmin || currentAdmin.adminType !== 'super-admin') {
        res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
            status: false,
            message: 'Super Admin access required'
        });
        return;
    }
    next();
};
exports.superAdminMiddleware = superAdminMiddleware;
// Middleware to check specific feature permission
const featurePermissionMiddleware = (requiredFeature) => {
    return (req, res, next) => {
        const currentAdmin = req.User;
        if (!currentAdmin) {
            res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
                status: false,
                message: 'Authentication required'
            });
            return;
        }
        // Super admin has all features
        if (currentAdmin.adminType === 'super-admin') {
            next();
            return;
        }
        // Check if admin has the required feature
        if (!currentAdmin.allowedFeatures ||
            !currentAdmin.allowedFeatures.includes(requiredFeature)) {
            res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
                status: false,
                message: `Access denied. You don't have permission to access ${requiredFeature}`
            });
            return;
        }
        next();
    };
};
exports.featurePermissionMiddleware = featurePermissionMiddleware;
// Middleware to check multiple feature permissions (admin needs at least one)
const anyFeaturePermissionMiddleware = (requiredFeatures) => {
    return (req, res, next) => {
        const currentAdmin = req.User;
        if (!currentAdmin) {
            res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
                status: false,
                message: 'Authentication required'
            });
            return;
        }
        // Super admin has all features
        if (currentAdmin.adminType === 'super-admin') {
            next();
            return;
        }
        // Check if admin has at least one of the required features
        const hasAnyFeature = requiredFeatures.some((feature) => currentAdmin.allowedFeatures && currentAdmin.allowedFeatures.includes(feature));
        if (!hasAnyFeature) {
            res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
                status: false,
                message: `Access denied. You need at least one of these permissions: ${requiredFeatures.join(', ')}`
            });
            return;
        }
        next();
    };
};
exports.anyFeaturePermissionMiddleware = anyFeaturePermissionMiddleware;
// Middleware to check multiple feature permissions (admin needs all)
const allFeaturePermissionMiddleware = (requiredFeatures) => {
    return (req, res, next) => {
        const currentAdmin = req.User;
        if (!currentAdmin) {
            res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
                status: false,
                message: 'Authentication required'
            });
            return;
        }
        // Super admin has all features
        if (currentAdmin.adminType === 'super-admin') {
            next();
            return;
        }
        // Check if admin has all required features
        const hasAllFeatures = requiredFeatures.every((feature) => currentAdmin.allowedFeatures && currentAdmin.allowedFeatures.includes(feature));
        if (!hasAllFeatures) {
            res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
                status: false,
                message: `Access denied. You need all these permissions: ${requiredFeatures.join(', ')}`
            });
            return;
        }
        next();
    };
};
exports.allFeaturePermissionMiddleware = allFeaturePermissionMiddleware;
// Middleware to validate admin is active
const activeAdminMiddleware = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const currentAdmin = req.User;
    if (!currentAdmin) {
        res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
            status: false,
            message: 'Authentication required'
        });
        return;
    }
    try {
        const admin = yield Admin_1.default.findById(currentAdmin._id);
        if (!admin) {
            res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Admin not found'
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
        if (admin.status === 'suspended') {
            res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
                status: false,
                message: 'Account is suspended. Please contact Super Admin.'
            });
            return;
        }
        next();
    }
    catch (error) {
        res.status(ResponseCode_1.ResponseCode.SERVER_ERROR).json({
            status: false,
            message: 'Server error'
        });
    }
});
exports.activeAdminMiddleware = activeAdminMiddleware;

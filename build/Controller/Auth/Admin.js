"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const ErrorHandler_1 = require("../../Lib/Utils/ErrorHandler");
const ResponseCode_1 = require("../../Lib/Utils/ResponseCode");
const User_1 = __importDefault(require("../../Model/User"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
// Helper function to create JWT token
const createToken = (data) => {
    var _a;
    return jsonwebtoken_1.default.sign(data, (_a = process.env.JWT_SECRET) !== null && _a !== void 0 ? _a : '', { expiresIn: '24h' });
};
// Admin Login
const adminLogin = (req, res) => {
    (0, ErrorHandler_1.InputValidator)(req.body, {
        email: 'required|email',
        password: 'required|string'
    })
        .then(() => {
        const { email, password } = req.body;
        User_1.default.findOne({ email, role: 'admin' })
            .then((user) => {
            if (!user || !user.comparePassword || !user.comparePassword(password)) {
                res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
                    status: false,
                    message: 'Invalid email or password'
                });
                return;
            }
            // Generate new token
            const token = createToken({
                _id: user._id,
                email: user.email,
                role: user.role
            });
            // Update token in database
            user.token = token;
            user.save();
            const userData = user.toObject();
            const response = {
                status: true,
                message: 'Admin login successful',
                data: {
                    firstName: userData.firstName,
                    lastName: userData.lastName,
                    email: userData.email,
                    role: userData.role,
                    profileImage: userData.profileImage,
                    token
                }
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
// Super Admin Login
const superAdminLogin = (req, res) => {
    (0, ErrorHandler_1.InputValidator)(req.body, {
        email: 'required|email',
        password: 'required|string'
    })
        .then(() => {
        const { email, password } = req.body;
        User_1.default.findOne({ email, role: 'super-admin' })
            .then((user) => {
            if (!user || !user.comparePassword || !user.comparePassword(password)) {
                res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
                    status: false,
                    message: 'Invalid email or password'
                });
                return;
            }
            // Generate new token
            const token = createToken({
                _id: user._id,
                email: user.email,
                role: user.role
            });
            // Update token in database
            user.token = token;
            user.save();
            const userData = user.toObject();
            const response = {
                status: true,
                message: 'Super admin login successful',
                data: {
                    firstName: userData.firstName,
                    lastName: userData.lastName,
                    email: userData.email,
                    role: userData.role,
                    profileImage: userData.profileImage,
                    token
                }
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
// Get current admin/super-admin profile
const getProfile = (req, res) => {
    var _a, _b;
    const userId = (_a = req.User) === null || _a === void 0 ? void 0 : _a._id;
    const userRole = (_b = req.User) === null || _b === void 0 ? void 0 : _b.role;
    if (!userId || (userRole !== 'admin' && userRole !== 'super-admin')) {
        res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
            status: false,
            message: 'Authentication required'
        });
        return;
    }
    User_1.default.findById(userId)
        .then((user) => {
        if (!user) {
            res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'User not found'
            });
            return;
        }
        const userData = user.toObject();
        const response = {
            status: true,
            message: 'Profile retrieved successfully',
            data: {
                firstName: userData.firstName,
                lastName: userData.lastName,
                email: userData.email,
                role: userData.role,
                profileImage: userData.profileImage,
                token: userData.token
            }
        };
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json(response);
    })
        .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
};
const AdminAuthController = {
    adminLogin,
    superAdminLogin,
    getProfile
};
exports.default = AdminAuthController;

"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const ErrorHandler_1 = require("../../Lib/Utils/ErrorHandler");
const ResponseCode_1 = require("../../Lib/Utils/ResponseCode");
const User_1 = __importDefault(require("../../Model/User"));
const Recruiter_1 = __importDefault(require("../../Model/Recruiter"));
const password_hash_1 = __importDefault(require("password-hash"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const IdGenerator_1 = require("../../Lib/Utils/IdGenerator");
// Helper function to create JWT token
const createToken = (data) => {
    var _a;
    return jsonwebtoken_1.default.sign(data, (_a = process.env.JWT_SECRET) !== null && _a !== void 0 ? _a : '', { expiresIn: '24h' });
};
const register = (req, res) => {
    // Validation rules for basic registration
    const validationRules = {
        firstName: 'string',
        lastName: 'string',
        email: 'required|email',
        password: 'required|string',
        resume: 'string',
        profileImage: 'string',
        'phone.number': 'string',
        'phone.countryCode': 'string',
        'currentAddress.address': 'string',
        'currentAddress.city': 'string',
        'currentAddress.pincode': 'string',
        'permanentAddress.address': 'string',
        'permanentAddress.city': 'string',
        'permanentAddress.pincode': 'string'
    };
    (0, ErrorHandler_1.InputValidator)(req.body, validationRules)
        .then(() => {
        // Check if user already exists
        User_1.default.findOne({ email: req.body.email })
            .then((existingUser) => {
            if (existingUser) {
                res.status(ResponseCode_1.ResponseCode.DUPLICATE_KEY_ERROR).json({
                    status: false,
                    message: 'User with this email already exists'
                });
                return;
            }
            // Generate unique recruiterId
            (0, IdGenerator_1.generateUniqueRecruiterId)(req.body.firstName, req.body.lastName)
                .then((recruiterId) => {
                var _a;
                // Create new user
                const userId = new mongoose_1.default.Types.ObjectId();
                const token = createToken({ _id: userId, email: req.body.email, role: 'recruiter' });
                const userData = {
                    _id: userId,
                    firstName: req.body.firstName,
                    lastName: req.body.lastName,
                    email: req.body.email,
                    password: password_hash_1.default.generate((_a = req.body.password) !== null && _a !== void 0 ? _a : '', {
                        saltLength: 10
                    }),
                    token,
                    role: 'recruiter',
                    profileImage: req.body.profileImage
                };
                const userModel = new User_1.default(userData);
                // Save the user
                userModel
                    .save()
                    .then(() => {
                    // Create recruiter profile
                    const recruiterObjId = new mongoose_1.default.Types.ObjectId();
                    const recruiterData = {
                        _id: recruiterObjId,
                        user: userId,
                        recruiterId,
                        phone: req.body.phone,
                        currentAddress: req.body.currentAddress,
                        permanentAddress: req.body.permanentAddress,
                        resume: req.body.resume,
                        isVerified: false,
                        signupProgress: 25, // 25% after basic info (1/4 stages in multi-stage flow)
                        completedStages: [1],
                        currentStage: 2, // Next stage to complete
                        status: 'pending' // Should be pending until all stages complete
                    };
                    const recruiterModel = new Recruiter_1.default(recruiterData);
                    const recruiterResponseData = {
                        firstName: userData.firstName,
                        lastName: userData.lastName,
                        email: userData.email,
                        phone: recruiterData.phone,
                        currentAddress: recruiterData.currentAddress,
                        permanentAddress: recruiterData.permanentAddress,
                        profileImage: userData.profileImage,
                        resume: recruiterData.resume,
                        token: userData.token
                    };
                    // Save the recruiter profile
                    recruiterModel
                        .save()
                        .then(() => {
                        const response = {
                            status: true,
                            message: 'Registration successful',
                            data: recruiterResponseData
                        };
                        res.status(ResponseCode_1.ResponseCode.SUCCESS).json(response);
                    })
                        .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
                })
                    .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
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
const login = (req, res) => {
    (0, ErrorHandler_1.InputValidator)(req.body, {
        email: 'required|email',
        password: 'required|string'
    })
        .then(() => {
        const { email, password } = req.body;
        User_1.default.findOne({ email, role: 'recruiter' })
            .then((user) => {
            if (!user || !user.comparePassword || !user.comparePassword(password)) {
                res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
                    status: false,
                    message: 'Invalid email or password'
                });
                return;
            }
            // Find the recruiter profile associated with this user
            Recruiter_1.default.findOne({ user: user._id })
                .then((recruiter) => {
                if (!recruiter) {
                    res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                        status: false,
                        message: 'Recruiter profile not found'
                    });
                    return;
                }
                const userData = user.toObject();
                const recruiterData = recruiter.toObject();
                const recruiterResponseData = {
                    firstName: userData.firstName,
                    lastName: userData.lastName,
                    email: userData.email,
                    phone: recruiterData.phone,
                    currentAddress: recruiterData.currentAddress,
                    permanentAddress: recruiterData.permanentAddress,
                    profileImage: userData.profileImage,
                    resume: recruiterData.resume,
                    token: createToken({
                        _id: userData._id,
                        email: userData.email,
                        role: userData.role
                    }),
                    role: userData.role,
                    signupProgress: recruiterData.signupProgress,
                    completedStages: recruiterData.completedStages,
                    currentStage: recruiterData.currentStage,
                    status: recruiterData.status,
                    isVerified: recruiterData.isVerified
                };
                const response = {
                    status: true,
                    message: 'Login successful',
                    data: recruiterResponseData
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
const RecruiterRegistrationController = {
    register,
    login
};
exports.default = RecruiterRegistrationController;

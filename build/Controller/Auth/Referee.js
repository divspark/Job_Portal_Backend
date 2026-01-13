"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const ErrorHandler_1 = require("../../Lib/Utils/ErrorHandler");
const ResponseCode_1 = require("../../Lib/Utils/ResponseCode");
const Referee_1 = __importDefault(require("../../Model/Referee"));
const password_hash_1 = __importDefault(require("password-hash"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
// Helper function to create JWT token
const createToken = (data) => {
    var _a;
    return jsonwebtoken_1.default.sign(data, (_a = process.env.JWT_SECRET) !== null && _a !== void 0 ? _a : '', { expiresIn: '24h' });
};
// Stage names for progress tracking
const STAGE_NAMES = [
    'Basic Information',
    'Professional Background',
    'Referee Details'
];
// Stage 1: Basic Information Signup (before dashboard access)
const signupStage1 = (req, res) => {
    const validationRules = {
        firstName: 'required|string',
        lastName: 'required|string',
        email: 'required|email',
        password: 'required|string|minLength:6',
        phoneNumber: 'required|string',
        profileImage: 'string'
    };
    (0, ErrorHandler_1.InputValidator)(req.body, validationRules)
        .then(() => {
        // Check if referee already exists
        Referee_1.default.findOne({ email: req.body.email })
            .then((existingReferee) => {
            if (existingReferee) {
                res.status(ResponseCode_1.ResponseCode.DUPLICATE_KEY_ERROR).json({
                    status: false,
                    message: 'Referee with this email already exists'
                });
                return;
            }
            // Create new referee
            const refereeId = new mongoose_1.default.Types.ObjectId();
            const token = createToken({
                _id: refereeId,
                email: req.body.email,
                role: 'referee'
            });
            const refereeData = {
                _id: refereeId,
                firstName: req.body.firstName,
                lastName: req.body.lastName,
                email: req.body.email,
                password: password_hash_1.default.generate(req.body.password, { saltLength: 10 }),
                phoneNumber: req.body.phoneNumber,
                profileImage: req.body.profileImage,
                token,
                signupProgress: 33, // 33% after stage 1 (1/3 stages)
                completedStages: [1],
                currentStage: 2,
                isVerified: false,
                status: 'pending'
            };
            const refereeModel = new Referee_1.default(refereeData);
            refereeModel.save()
                .then(() => {
                const response = {
                    status: true,
                    message: 'Stage 1 completed successfully. You can now access the dashboard.',
                    data: {
                        firstName: refereeData.firstName,
                        lastName: refereeData.lastName,
                        email: refereeData.email,
                        phoneNumber: refereeData.phoneNumber,
                        profileImage: refereeData.profileImage,
                        signupProgress: refereeData.signupProgress,
                        completedStages: refereeData.completedStages,
                        currentStage: refereeData.currentStage,
                        isVerified: refereeData.isVerified,
                        status: refereeData.status,
                        token: refereeData.token,
                        message: 'Please complete the remaining stages to activate your account',
                        nextStage: 2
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
// Stage 2: Professional Background (after dashboard access)
const signupStage2 = (req, res) => {
    const validationRules = {
        currentCompany: 'required|string',
        currentDesignation: 'required|string',
        totalExperience: 'required|numeric',
        industryExperience: 'required|array',
        functionalAreas: 'required|array',
        expertiseAreas: 'required|array'
    };
    (0, ErrorHandler_1.InputValidator)(req.body, validationRules)
        .then(() => {
        var _a;
        const refereeId = (_a = req.User) === null || _a === void 0 ? void 0 : _a._id;
        if (!refereeId) {
            res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
                status: false,
                message: 'Authentication required'
            });
            return;
        }
        Referee_1.default.findById(refereeId)
            .then((referee) => {
            if (!referee) {
                res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Referee not found'
                });
                return;
            }
            // Update referee with stage 2 data
            const updateData = Object.assign(Object.assign({}, req.body), { signupProgress: 67, completedStages: [...referee.completedStages, 2], currentStage: 3 });
            Referee_1.default.findByIdAndUpdate(refereeId, updateData, { new: true })
                .then((updatedReferee) => {
                if (!updatedReferee) {
                    res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                        status: false,
                        message: 'Failed to update referee'
                    });
                    return;
                }
                const response = {
                    status: true,
                    message: 'Stage 2 (Professional Background) completed successfully',
                    data: {
                        firstName: updatedReferee.firstName,
                        lastName: updatedReferee.lastName,
                        email: updatedReferee.email,
                        phoneNumber: updatedReferee.phoneNumber,
                        profileImage: updatedReferee.profileImage,
                        signupProgress: updatedReferee.signupProgress,
                        completedStages: updatedReferee.completedStages,
                        currentStage: updatedReferee.currentStage,
                        isVerified: updatedReferee.isVerified,
                        status: updatedReferee.status,
                        token: updatedReferee.token,
                        message: 'Professional background saved successfully',
                        nextStage: 3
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
// Stage 3: Referee Details (final stage)
const signupStage3 = (req, res) => {
    const validationRules = {
        refereeType: 'required|string|in:internal,external,consultant',
        organizationAffiliation: 'required|string',
        referenceCapacity: 'required|string',
        specializations: 'required|array',
        availabilityHours: 'required|string',
        preferredCommunicationMode: 'required|array'
    };
    (0, ErrorHandler_1.InputValidator)(req.body, validationRules)
        .then(() => {
        var _a;
        const refereeId = (_a = req.User) === null || _a === void 0 ? void 0 : _a._id;
        if (!refereeId) {
            res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
                status: false,
                message: 'Authentication required'
            });
            return;
        }
        Referee_1.default.findById(refereeId)
            .then((referee) => {
            if (!referee) {
                res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Referee not found'
                });
                return;
            }
            // Update referee with stage 3 data (final stage)
            const updateData = Object.assign(Object.assign({}, req.body), { signupProgress: 100, completedStages: [...referee.completedStages, 3], currentStage: 3, status: 'active' // Activate account after completion
             });
            Referee_1.default.findByIdAndUpdate(refereeId, updateData, { new: true })
                .then((updatedReferee) => {
                if (!updatedReferee) {
                    res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                        status: false,
                        message: 'Failed to update referee'
                    });
                    return;
                }
                const response = {
                    status: true,
                    message: 'Congratulations! All signup stages completed successfully. Your account is now active.',
                    data: {
                        firstName: updatedReferee.firstName,
                        lastName: updatedReferee.lastName,
                        email: updatedReferee.email,
                        phoneNumber: updatedReferee.phoneNumber,
                        profileImage: updatedReferee.profileImage,
                        signupProgress: updatedReferee.signupProgress,
                        completedStages: updatedReferee.completedStages,
                        currentStage: updatedReferee.currentStage,
                        isVerified: updatedReferee.isVerified,
                        status: updatedReferee.status,
                        token: updatedReferee.token,
                        message: 'Account setup completed successfully',
                        isCompleted: true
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
// Login
const login = (req, res) => {
    (0, ErrorHandler_1.InputValidator)(req.body, {
        email: 'required|email',
        password: 'required|string'
    })
        .then(() => {
        const { email, password } = req.body;
        Referee_1.default.findOne({ email })
            .then((referee) => {
            if (!referee || !referee.comparePassword || !referee.comparePassword(password)) {
                res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
                    status: false,
                    message: 'Invalid email or password'
                });
                return;
            }
            // Generate new token
            const token = createToken({
                _id: referee._id,
                email: referee.email,
                role: 'referee'
            });
            // Update token in database
            referee.token = token;
            referee.save();
            const refereeData = referee.toObject();
            const response = {
                status: true,
                message: 'Login successful',
                data: {
                    firstName: refereeData.firstName,
                    lastName: refereeData.lastName,
                    email: refereeData.email,
                    phoneNumber: refereeData.phoneNumber,
                    profileImage: refereeData.profileImage,
                    signupProgress: refereeData.signupProgress,
                    completedStages: refereeData.completedStages,
                    currentStage: refereeData.currentStage,
                    isVerified: refereeData.isVerified,
                    status: refereeData.status,
                    token,
                    // Include additional profile data if available
                    currentCompany: refereeData.currentCompany,
                    currentDesignation: refereeData.currentDesignation,
                    totalExperience: refereeData.totalExperience,
                    refereeType: refereeData.refereeType,
                    organizationAffiliation: refereeData.organizationAffiliation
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
// Get signup progress
const getProgress = (req, res) => {
    var _a;
    const refereeId = (_a = req.User) === null || _a === void 0 ? void 0 : _a._id;
    if (!refereeId) {
        res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
            status: false,
            message: 'Authentication required'
        });
        return;
    }
    Referee_1.default.findById(refereeId)
        .then((referee) => {
        if (!referee) {
            res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Referee not found'
            });
            return;
        }
        const response = {
            status: true,
            message: 'Progress retrieved successfully',
            data: {
                signupProgress: referee.signupProgress,
                completedStages: referee.completedStages,
                currentStage: referee.currentStage,
                totalStages: 3,
                stageNames: STAGE_NAMES
            }
        };
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json(response);
    })
        .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
};
const RefereeAuthController = {
    signupStage1,
    signupStage2,
    signupStage3,
    login,
    getProgress
};
exports.default = RefereeAuthController;

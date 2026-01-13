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
// Stage names for progress tracking
const STAGE_NAMES = [
    'Basic Information',
    'Contact & Address',
    'Professional Background',
    'Specialization & Preferences'
];
// Stage 1: Basic Information Signup (before dashboard access)
const signupStage1 = (req, res) => {
    const validationRules = {
        firstName: 'required|string',
        lastName: 'required|string',
        email: 'required|email',
        password: 'required|string|minLength:6',
        profileImage: 'string'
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
            // Create new user
            const userId = new mongoose_1.default.Types.ObjectId();
            const token = createToken({
                _id: userId,
                email: req.body.email,
                role: 'recruiter'
            });
            const userData = {
                _id: userId,
                firstName: req.body.firstName,
                lastName: req.body.lastName,
                email: req.body.email,
                password: password_hash_1.default.generate(req.body.password, { saltLength: 10 }),
                token,
                role: 'recruiter',
                profileImage: req.body.profileImage
            };
            const userModel = new User_1.default(userData);
            userModel.save()
                .then(() => {
                // Generate unique recruiterId
                (0, IdGenerator_1.generateUniqueRecruiterId)(req.body.firstName, req.body.lastName)
                    .then((recruiterId) => {
                    // Create recruiter profile with stage 1 completion
                    const recruiterObjId = new mongoose_1.default.Types.ObjectId();
                    const recruiterData = {
                        _id: recruiterObjId,
                        user: userId,
                        recruiterId,
                        signupProgress: 25, // 25% after stage 1 (1/4 stages)
                        completedStages: [1],
                        currentStage: 2,
                        isVerified: false,
                        status: 'pending',
                        phone: { number: '', countryCode: '' }, // Will be filled in stage 2
                        currentAddress: { address: '', city: '', pincode: '' }, // Will be filled in stage 2
                        permanentAddress: { address: '', city: '', pincode: '' } // Will be filled in stage 2
                    };
                    const recruiterModel = new Recruiter_1.default(recruiterData);
                    recruiterModel.save()
                        .then(() => {
                        const response = {
                            status: true,
                            message: 'Stage 1 completed successfully. Please proceed to Stage 2.',
                            data: {
                                firstName: userData.firstName,
                                lastName: userData.lastName,
                                email: userData.email,
                                recruiterId: recruiterData.recruiterId,
                                signupProgress: recruiterData.signupProgress,
                                completedStages: recruiterData.completedStages,
                                currentStage: recruiterData.currentStage,
                                isVerified: recruiterData.isVerified,
                                status: recruiterData.status,
                                token: userData.token,
                                message: 'Basic information saved successfully',
                                nextStage: 2
                            }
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
// Stage 2: Contact & Address (before dashboard access)
const signupStage2 = (req, res) => {
    const validationRules = {
        'phone.number': 'required|string',
        'phone.countryCode': 'required|string',
        'currentAddress.address': 'required|string',
        'currentAddress.city': 'required|string',
        'currentAddress.pincode': 'required|string',
        'permanentAddress.address': 'required|string',
        'permanentAddress.city': 'required|string',
        'permanentAddress.pincode': 'required|string'
    };
    (0, ErrorHandler_1.InputValidator)(req.body, validationRules)
        .then(() => {
        var _a;
        const userId = (_a = req.User) === null || _a === void 0 ? void 0 : _a._id;
        if (!userId) {
            res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
                status: false,
                message: 'Authentication required'
            });
            return;
        }
        Recruiter_1.default.findOne({ user: userId })
            .then((recruiter) => {
            if (!recruiter) {
                res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Recruiter not found'
                });
                return;
            }
            // Update recruiter with stage 2 data
            const updateData = Object.assign(Object.assign({}, req.body), { signupProgress: 50, completedStages: [...recruiter.completedStages, 2], currentStage: 3 });
            Recruiter_1.default.findByIdAndUpdate(recruiter._id, updateData, { new: true })
                .populate('user')
                .then((updatedRecruiter) => {
                if (!updatedRecruiter) {
                    res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                        status: false,
                        message: 'Failed to update recruiter'
                    });
                    return;
                }
                const userData = updatedRecruiter.user;
                const response = {
                    status: true,
                    message: 'Stage 2 completed successfully. You can now access the dashboard!',
                    data: {
                        firstName: userData.firstName,
                        lastName: userData.lastName,
                        email: userData.email,
                        recruiterId: updatedRecruiter.recruiterId,
                        signupProgress: updatedRecruiter.signupProgress,
                        completedStages: updatedRecruiter.completedStages,
                        currentStage: updatedRecruiter.currentStage,
                        isVerified: updatedRecruiter.isVerified,
                        status: updatedRecruiter.status,
                        token: userData.token,
                        message: 'Contact and address information saved successfully',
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
// Stage 3: Professional Background (after dashboard access)
const signupStage3 = (req, res) => {
    const validationRules = {
        resume: 'required|string',
        totalExperience: 'required|numeric',
        experienceLevel: 'required|array',
        'lastOrganization.position': 'required|string',
        'lastOrganization.employmentType': 'required|string',
        'lastOrganization.startYear': 'required|numeric',
        linkedinProfile: 'string',
        latestQualification: 'required|string'
    };
    (0, ErrorHandler_1.InputValidator)(req.body, validationRules)
        .then(() => {
        var _a;
        const userId = (_a = req.User) === null || _a === void 0 ? void 0 : _a._id;
        if (!userId) {
            res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
                status: false,
                message: 'Authentication required'
            });
            return;
        }
        Recruiter_1.default.findOne({ user: userId })
            .then((recruiter) => {
            if (!recruiter) {
                res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Recruiter not found'
                });
                return;
            }
            // Update recruiter with stage 3 data
            const updateData = Object.assign(Object.assign({}, req.body), { signupProgress: 75, completedStages: [...recruiter.completedStages, 3], currentStage: 4 });
            Recruiter_1.default.findByIdAndUpdate(recruiter._id, updateData, { new: true })
                .populate('user')
                .then((updatedRecruiter) => {
                if (!updatedRecruiter) {
                    res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                        status: false,
                        message: 'Failed to update recruiter'
                    });
                    return;
                }
                const userData = updatedRecruiter.user;
                const response = {
                    status: true,
                    message: 'Stage 3 (Professional Background) completed successfully',
                    data: {
                        firstName: userData.firstName,
                        lastName: userData.lastName,
                        email: userData.email,
                        recruiterId: updatedRecruiter.recruiterId,
                        signupProgress: updatedRecruiter.signupProgress,
                        completedStages: updatedRecruiter.completedStages,
                        currentStage: updatedRecruiter.currentStage,
                        isVerified: updatedRecruiter.isVerified,
                        status: updatedRecruiter.status,
                        token: userData.token,
                        message: 'Professional background saved successfully',
                        nextStage: 4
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
// Stage 4: Specialization & Preferences (after dashboard access)
const signupStage4 = (req, res) => {
    const validationRules = {
        sectorSpecialization: 'required|array',
        otherSectorSpecification: 'string',
        about: 'required|string',
        joinReason: 'required|string',
        monthlyClosures: 'required|numeric',
        jobSource: 'required|string|in:Social Media,Friends,Job portal,Colleagues,Other',
        otherJobSourceSpecification: 'string'
    };
    (0, ErrorHandler_1.InputValidator)(req.body, validationRules)
        .then(() => {
        var _a;
        const userId = (_a = req.User) === null || _a === void 0 ? void 0 : _a._id;
        if (!userId) {
            res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
                status: false,
                message: 'Authentication required'
            });
            return;
        }
        Recruiter_1.default.findOne({ user: userId })
            .then((recruiter) => {
            if (!recruiter) {
                res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Recruiter not found'
                });
                return;
            }
            // Update recruiter with stage 4 data
            const sectorId = Array.isArray(req.body.sectorSpecialization)
                ? req.body.sectorSpecialization.reduce((acc, id) => {
                    if (mongoose_1.default.Types.ObjectId.isValid(id)) {
                        acc.push(new mongoose_1.default.Types.ObjectId(id));
                    }
                    return acc;
                }, [])
                : [];
            const updateData = Object.assign(Object.assign({}, req.body), { sectorSpecialization: sectorId, signupProgress: 100, completedStages: [...recruiter.completedStages, 4], currentStage: 5 // 5 indicates completion (stages 1-4 complete)
             });
            console.log('Stage 4 Update Debug:', {
                recruiterId: recruiter._id,
                updateData,
                previousProgress: recruiter.signupProgress,
                previousStages: recruiter.completedStages
            });
            Recruiter_1.default.findByIdAndUpdate(recruiter._id, updateData, { new: true })
                .populate('user')
                .then((updatedRecruiter) => {
                if (!updatedRecruiter) {
                    res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                        status: false,
                        message: 'Failed to update recruiter'
                    });
                    return;
                }
                console.log('Stage 4 Update Success Debug:', {
                    updatedProgress: updatedRecruiter.signupProgress,
                    updatedStages: updatedRecruiter.completedStages,
                    updatedCurrentStage: updatedRecruiter.currentStage
                });
                const userData = updatedRecruiter.user;
                const response = {
                    status: true,
                    message: 'Stage 4 (Specialization & Preferences) completed successfully',
                    data: {
                        firstName: userData.firstName,
                        lastName: userData.lastName,
                        email: userData.email,
                        recruiterId: updatedRecruiter.recruiterId,
                        signupProgress: updatedRecruiter.signupProgress,
                        completedStages: updatedRecruiter.completedStages,
                        currentStage: updatedRecruiter.currentStage,
                        isVerified: updatedRecruiter.isVerified,
                        status: updatedRecruiter.status,
                        token: userData.token,
                        message: 'Specialization and preferences saved successfully',
                        nextStage: undefined // No next stage - signup complete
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
                const recruiterData = recruiter.toObject();
                const response = {
                    status: true,
                    message: 'Login successful',
                    data: {
                        firstName: userData.firstName,
                        lastName: userData.lastName,
                        email: userData.email,
                        recruiterId: recruiterData.recruiterId,
                        signupProgress: recruiterData.signupProgress,
                        completedStages: recruiterData.completedStages,
                        currentStage: recruiterData.currentStage,
                        isVerified: recruiterData.isVerified,
                        status: recruiterData.status,
                        token,
                        // Include additional profile data if available
                        phone: recruiterData.phone,
                        currentAddress: recruiterData.currentAddress,
                        permanentAddress: recruiterData.permanentAddress,
                        resume: recruiterData.resume,
                        totalExperience: recruiterData.totalExperience,
                        about: recruiterData.about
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
// Get signup progress
const getProgress = (req, res) => {
    var _a;
    const userId = (_a = req.User) === null || _a === void 0 ? void 0 : _a._id;
    if (!userId) {
        res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
            status: false,
            message: 'Authentication required'
        });
        return;
    }
    Recruiter_1.default.findOne({ user: userId })
        .then((recruiter) => {
        var _a, _b, _c, _d;
        if (!recruiter) {
            res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Recruiter not found'
            });
            return;
        }
        // Calculate actual progress based on data presence
        const hasStage2Data = !!(((_a = recruiter.phone) === null || _a === void 0 ? void 0 : _a.number) && ((_b = recruiter.currentAddress) === null || _b === void 0 ? void 0 : _b.address));
        const hasStage3Data = !!(recruiter.totalExperience !== undefined && ((_d = (_c = recruiter.experienceLevel) === null || _c === void 0 ? void 0 : _c.length) !== null && _d !== void 0 ? _d : 0) > 0);
        // ✅ Fixed: Check for required fields from stage 4 (professional info)
        // Stage 4 includes: latestQualification, joinReason, monthlyClosures, jobSource, references, fatherName, motherName
        const hasStage4Data = !!(recruiter.latestQualification &&
            recruiter.joinReason &&
            recruiter.monthlyClosures !== undefined &&
            recruiter.jobSource);
        // Calculate correct progress based on actual data
        let actualProgress = 25; // Stage 1 is always completed
        let actualCompletedStages = [1];
        let actualCurrentStage = 2;
        if (hasStage2Data) {
            actualProgress = 50;
            actualCompletedStages = [1, 2];
            actualCurrentStage = 3;
        }
        if (hasStage3Data) {
            actualProgress = 75;
            actualCompletedStages = [1, 2, 3];
            actualCurrentStage = 4;
        }
        if (hasStage4Data) {
            actualProgress = 100;
            actualCompletedStages = [1, 2, 3, 4];
            actualCurrentStage = 5;
        }
        // Debug logging
        console.log('Recruiter Progress Debug:', {
            userId,
            storedProgress: recruiter.signupProgress,
            storedStages: recruiter.completedStages,
            storedCurrentStage: recruiter.currentStage,
            actualProgress,
            actualCompletedStages,
            actualCurrentStage,
            hasStage2Data,
            hasStage3Data,
            hasStage4Data,
            progressMismatch: recruiter.signupProgress !== actualProgress
        });
        // If there's a mismatch, update the database with correct values
        if (recruiter.signupProgress !== actualProgress ||
            JSON.stringify(recruiter.completedStages) !== JSON.stringify(actualCompletedStages) ||
            recruiter.currentStage !== actualCurrentStage) {
            console.log('Progress mismatch detected, updating database...');
            Recruiter_1.default.findByIdAndUpdate(recruiter._id, {
                signupProgress: actualProgress,
                completedStages: actualCompletedStages,
                currentStage: actualCurrentStage
            }).catch(error => console.error('Failed to update progress:', error));
        }
        const response = {
            status: true,
            message: 'Progress retrieved successfully',
            data: {
                signupProgress: actualProgress,
                completedStages: actualCompletedStages,
                currentStage: actualCurrentStage,
                totalStages: 4,
                stageNames: STAGE_NAMES
            }
        };
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json(response);
    })
        .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
};
const RecruiterMultiStageAuthController = {
    signupStage1,
    signupStage2,
    signupStage3,
    signupStage4,
    login,
    getProgress
};
exports.default = RecruiterMultiStageAuthController;

"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getProgress = exports.login = exports.signupStage5 = exports.signupStage4 = exports.signupStage3 = exports.signupStage2 = exports.signupStage1 = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const ErrorHandler_1 = require("../../Lib/Utils/ErrorHandler");
const ResponseCode_1 = require("../../Lib/Utils/ResponseCode");
const JobSeeker_1 = __importDefault(require("../../Model/JobSeeker"));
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
    'Personal Details & Address',
    'Education & Experience',
    'Skills & Preferences',
    'Additional Information'
];
// Stage 1: Basic Information Signup (before dashboard access)
const signupStage1 = (req, res) => {
    const validationRules = {
        name: 'required|string',
        email: 'required|email',
        password: 'required|string|minLength:6',
        'phone.number': 'required|string',
        'phone.countryCode': 'required|string',
        profilePicture: 'string'
    };
    (0, ErrorHandler_1.InputValidator)(req.body, validationRules)
        .then(() => {
        // Check if job seeker already exists
        JobSeeker_1.default.findOne({ email: req.body.email })
            .then((existingJobSeeker) => {
            if (existingJobSeeker) {
                res.status(ResponseCode_1.ResponseCode.DUPLICATE_KEY_ERROR).json({
                    status: false,
                    message: 'Job seeker with this email already exists'
                });
                return;
            }
            // Create new job seeker
            const jobSeekerId = new mongoose_1.default.Types.ObjectId();
            const token = createToken({
                _id: jobSeekerId,
                email: req.body.email,
                role: 'jobseeker'
            });
            const jobSeekerData = {
                _id: jobSeekerId,
                name: req.body.name,
                email: req.body.email,
                password: password_hash_1.default.generate(req.body.password, { saltLength: 10 }),
                phone: req.body.phone,
                profilePicture: req.body.profilePicture,
                token,
                signupProgress: 20, // 20% after stage 1 (1/5 stages)
                completedStages: [1],
                currentStage: 2,
                isVerified: false,
                status: 'pending'
            };
            const jobSeekerModel = new JobSeeker_1.default(jobSeekerData);
            jobSeekerModel.save()
                .then(() => {
                const response = {
                    status: true,
                    message: 'Stage 1 completed successfully. You can now access the dashboard.',
                    data: {
                        name: jobSeekerData.name,
                        email: jobSeekerData.email,
                        phone: jobSeekerData.phone,
                        profilePicture: jobSeekerData.profilePicture,
                        signupProgress: jobSeekerData.signupProgress,
                        completedStages: jobSeekerData.completedStages,
                        currentStage: jobSeekerData.currentStage,
                        isVerified: jobSeekerData.isVerified,
                        status: jobSeekerData.status,
                        token: jobSeekerData.token,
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
exports.signupStage1 = signupStage1;
// Stage 2: Education Details (after dashboard access)
const signupStage2 = (req, res) => {
    const validationRules = {
        education: 'required|array',
        'education.*.degree': 'required|string',
        'education.*.institution': 'required|string',
        'education.*.studyType': 'required|string',
        'education.*.startDate': 'required|string',
        'education.*.endDate': 'required|string',
        'education.*.document': 'string',
        'education.*.fieldOfStudy': 'required|string'
    };
    (0, ErrorHandler_1.InputValidator)(req.body, validationRules)
        .then(() => {
        var _a;
        const jobSeekerId = (_a = req.User) === null || _a === void 0 ? void 0 : _a._id;
        if (!jobSeekerId) {
            res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
                status: false,
                message: 'Authentication required'
            });
            return;
        }
        JobSeeker_1.default.findById(jobSeekerId)
            .then((jobSeeker) => {
            if (!jobSeeker) {
                res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Job seeker not found'
                });
                return;
            }
            // Update job seeker with stage 2 data
            const updateData = Object.assign(Object.assign({}, req.body), { signupProgress: 40, completedStages: [...jobSeeker.completedStages, 2], currentStage: 3 });
            JobSeeker_1.default.findByIdAndUpdate(jobSeekerId, updateData, { new: true })
                .then((updatedJobSeeker) => {
                if (!updatedJobSeeker) {
                    res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                        status: false,
                        message: 'Failed to update job seeker'
                    });
                    return;
                }
                const response = {
                    status: true,
                    message: 'Stage 2 (Education Details) completed successfully',
                    data: {
                        name: updatedJobSeeker.name,
                        email: updatedJobSeeker.email,
                        signupProgress: updatedJobSeeker.signupProgress,
                        completedStages: updatedJobSeeker.completedStages,
                        currentStage: updatedJobSeeker.currentStage,
                        token: updatedJobSeeker.token,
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
exports.signupStage2 = signupStage2;
// Stage 3: Work Experience & Preferences (after dashboard access)
const signupStage3 = (req, res) => {
    const validationRules = {
        experienceDetails: 'array',
        totalExperience: 'numeric',
        totalExperienceInMonth: 'numeric',
        currentWorkingStatus: 'string|in:working,not-working,serving-notice-period',
        noticePeriod: 'numeric',
        resume: 'string',
        skills: 'array',
        sectorPreference: 'array',
        currentSalary: 'numeric',
        expectedSalary: 'numeric',
        roleLookingFor: 'string',
        currentIndustry: 'string',
        areaOfExpertise: 'string',
        functionalArea: 'string',
        preferredLocation: 'string',
        ctc: 'numeric',
        expectedCtc: 'numeric'
    };
    (0, ErrorHandler_1.InputValidator)(req.body, validationRules)
        .then(() => {
        var _a;
        const jobSeekerId = (_a = req.User) === null || _a === void 0 ? void 0 : _a._id;
        if (!jobSeekerId) {
            res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
                status: false,
                message: 'Authentication required'
            });
            return;
        }
        JobSeeker_1.default.findById(jobSeekerId)
            .then((jobSeeker) => {
            if (!jobSeeker) {
                res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Job seeker not found'
                });
                return;
            }
            // Update job seeker with stage 3 data
            const updateData = Object.assign(Object.assign({}, req.body), { signupProgress: 60, completedStages: [...jobSeeker.completedStages, 3], currentStage: 4 });
            JobSeeker_1.default.findByIdAndUpdate(jobSeekerId, updateData, { new: true })
                .then((updatedJobSeeker) => {
                if (!updatedJobSeeker) {
                    res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                        status: false,
                        message: 'Failed to update job seeker'
                    });
                    return;
                }
                const response = {
                    status: true,
                    message: 'Stage 3 (Work Experience & Preferences) completed successfully',
                    data: {
                        name: updatedJobSeeker.name,
                        email: updatedJobSeeker.email,
                        signupProgress: updatedJobSeeker.signupProgress,
                        completedStages: updatedJobSeeker.completedStages,
                        currentStage: updatedJobSeeker.currentStage,
                        token: updatedJobSeeker.token,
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
exports.signupStage3 = signupStage3;
// Stage 4: Certifications (after dashboard access)
const signupStage4 = (req, res) => {
    const validationRules = {
        certifications: 'array',
        'certifications.*.name': 'string',
        'certifications.*.organization': 'string',
        'certifications.*.issueDate': 'date',
        'certifications.*.expiryDate': 'date'
    };
    (0, ErrorHandler_1.InputValidator)(req.body, validationRules)
        .then(() => {
        var _a;
        const jobSeekerId = (_a = req.User) === null || _a === void 0 ? void 0 : _a._id;
        if (!jobSeekerId) {
            res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
                status: false,
                message: 'Authentication required'
            });
            return;
        }
        JobSeeker_1.default.findById(jobSeekerId)
            .then((jobSeeker) => {
            if (!jobSeeker) {
                res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Job seeker not found'
                });
                return;
            }
            // Update job seeker with stage 4 data
            const updateData = Object.assign(Object.assign({}, req.body), { signupProgress: 80, completedStages: [...jobSeeker.completedStages, 4], currentStage: 5 });
            JobSeeker_1.default.findByIdAndUpdate(jobSeekerId, updateData, { new: true })
                .then((updatedJobSeeker) => {
                if (!updatedJobSeeker) {
                    res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                        status: false,
                        message: 'Failed to update job seeker'
                    });
                    return;
                }
                const response = {
                    status: true,
                    message: 'Stage 4 (Certifications) completed successfully',
                    data: {
                        name: updatedJobSeeker.name,
                        email: updatedJobSeeker.email,
                        signupProgress: updatedJobSeeker.signupProgress,
                        completedStages: updatedJobSeeker.completedStages,
                        currentStage: updatedJobSeeker.currentStage,
                        token: updatedJobSeeker.token,
                        nextStage: 5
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
exports.signupStage4 = signupStage4;
// Stage 5: Additional Information (final stage)
const signupStage5 = (req, res) => {
    const validationRules = {
        certifications: 'array',
        maritalStatus: 'string|in:single,married,divorced,widowed',
        handelTeams: 'boolean',
        handelTeamExperience: 'numeric',
        willingToWork6Days: 'boolean',
        willingToRelocate: 'boolean',
        relocationPreference: 'string',
        joinInStartup: 'boolean',
        isDifferentlyAbled: 'boolean',
        hasMedicalProblem: 'boolean',
        medicalProblemDetails: 'string',
        willingToTravel: 'boolean',
        languages: 'array'
    };
    (0, ErrorHandler_1.InputValidator)(req.body, validationRules)
        .then(() => {
        var _a;
        const jobSeekerId = (_a = req.User) === null || _a === void 0 ? void 0 : _a._id;
        if (!jobSeekerId) {
            res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
                status: false,
                message: 'Authentication required'
            });
            return;
        }
        JobSeeker_1.default.findById(jobSeekerId)
            .then((jobSeeker) => {
            if (!jobSeeker) {
                res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Job seeker not found'
                });
                return;
            }
            // Update job seeker with stage 5 data (final stage)
            const updateData = Object.assign(Object.assign({}, req.body), { signupProgress: 100, completedStages: [...jobSeeker.completedStages, 5], currentStage: 5, status: 'active' // Activate account after completion
             });
            JobSeeker_1.default.findByIdAndUpdate(jobSeekerId, updateData, { new: true })
                .then((updatedJobSeeker) => {
                if (!updatedJobSeeker) {
                    res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                        status: false,
                        message: 'Failed to update job seeker'
                    });
                    return;
                }
                const response = {
                    status: true,
                    message: 'Congratulations! All signup stages completed successfully. Your account is now active.',
                    data: {
                        name: updatedJobSeeker.name,
                        email: updatedJobSeeker.email,
                        signupProgress: updatedJobSeeker.signupProgress,
                        completedStages: updatedJobSeeker.completedStages,
                        currentStage: updatedJobSeeker.currentStage,
                        status: updatedJobSeeker.status,
                        token: updatedJobSeeker.token,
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
exports.signupStage5 = signupStage5;
// Login
const login = (req, res) => {
    (0, ErrorHandler_1.InputValidator)(req.body, {
        email: 'required|email',
        password: 'required|string'
    })
        .then(() => {
        const { email, password } = req.body;
        JobSeeker_1.default.findOne({ email })
            .then((jobSeeker) => {
            if (!jobSeeker || !jobSeeker.comparePassword || !jobSeeker.comparePassword(password)) {
                res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
                    status: false,
                    message: 'Invalid email or password'
                });
                return;
            }
            // Generate new token
            const token = createToken({
                _id: jobSeeker._id,
                email: jobSeeker.email,
                role: 'jobseeker'
            });
            // Update token in database
            jobSeeker.token = token;
            jobSeeker.save();
            const jobSeekerData = jobSeeker.toObject();
            const response = {
                status: true,
                message: 'Login successful',
                data: Object.assign(Object.assign({}, jobSeekerData), { token })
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
exports.login = login;
// Get signup progress
const getProgress = (req, res) => {
    var _a;
    const jobSeekerId = (_a = req.User) === null || _a === void 0 ? void 0 : _a._id;
    if (!jobSeekerId) {
        res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
            status: false,
            message: 'Authentication required'
        });
        return;
    }
    JobSeeker_1.default.findById(jobSeekerId)
        .then((jobSeeker) => {
        if (!jobSeeker) {
            res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Job seeker not found'
            });
            return;
        }
        const response = {
            status: true,
            message: 'Progress retrieved successfully',
            data: {
                signupProgress: jobSeeker.signupProgress,
                completedStages: jobSeeker.completedStages,
                currentStage: jobSeeker.currentStage,
                totalStages: 5,
                stageNames: STAGE_NAMES
            }
        };
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json(response);
    })
        .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
};
exports.getProgress = getProgress;
const JobSeekerAuthController = {
    signupStage1: exports.signupStage1,
    signupStage2: exports.signupStage2,
    signupStage3: exports.signupStage3,
    signupStage4: exports.signupStage4,
    signupStage5: exports.signupStage5,
    login: exports.login,
    getProgress: exports.getProgress
};
exports.default = JobSeekerAuthController;

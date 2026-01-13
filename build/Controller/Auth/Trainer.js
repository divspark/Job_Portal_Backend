"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const ErrorHandler_1 = require("../../Lib/Utils/ErrorHandler");
const ResponseCode_1 = require("../../Lib/Utils/ResponseCode");
const Trainer_1 = __importDefault(require("../../Model/Trainer"));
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
    'Education Information',
    'Work & Expertise Details',
    'Certificates',
    'Training Portfolio'
];
const TOTAL_STAGES = STAGE_NAMES.length;
// Calculate progress percentage based on completed stages
const calculateProgress = (completedStages) => {
    if (!TOTAL_STAGES) {
        return 0;
    }
    const uniqueStages = new Set(completedStages);
    return Math.min(100, Math.round((uniqueStages.size / TOTAL_STAGES) * 100));
};
const mergeCompletedStages = (completedStages = [], stage) => {
    const stagesSet = new Set(completedStages);
    stagesSet.add(stage);
    return Array.from(stagesSet).sort((a, b) => a - b);
};
// Stage 1: Basic Information Signup (before dashboard access)
const signupStage1 = (req, res) => {
    const validationRules = {
        fullName: 'string',
        email: 'required|email',
        password: 'required|string|minLength:6',
        phone: 'required|object',
        'phone.countryCode': 'required|string',
        'phone.number': 'required|string',
        profilePicture: 'string',
        // KYC fields (optional for stage 1, but may be included)
        panDetails: 'object',
        'panDetails.number': 'string',
        'panDetails.image': 'string',
        aadharDetails: 'object',
        'aadharDetails.number': 'string',
        'aadharDetails.image': 'string',
        bankDetails: 'object',
        'bankDetails.accountNumber': 'string',
        'bankDetails.accountHolderName': 'string',
        'bankDetails.bankName': 'string',
        'bankDetails.branchName': 'string',
        'bankDetails.ifscCode': 'string',
        'bankDetails.accountType': 'string',
        cancelChequeOrPassbookImage: 'string',
        // Address fields
        currentAddress: 'object',
        'currentAddress.address': 'string',
        'currentAddress.city': 'string',
        'currentAddress.pincode': 'string',
        'currentAddress.state': 'string',
        permanentAddress: 'object',
        'permanentAddress.address': 'string',
        'permanentAddress.city': 'string',
        'permanentAddress.pincode': 'string',
        'permanentAddress.state': 'string',
        // Professional fields
        resume: 'string'
    };
    (0, ErrorHandler_1.InputValidator)(req.body, validationRules)
        .then(() => {
        // Validate that fullName is provided
        if (!req.body.fullName || req.body.fullName.trim() === '') {
            res.status(ResponseCode_1.ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: 'fullName is required'
            });
            return;
        }
        // Check if trainer already exists
        Trainer_1.default.findOne({ email: req.body.email })
            .then((existingTrainer) => {
            var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l;
            if (existingTrainer) {
                res.status(ResponseCode_1.ResponseCode.DUPLICATE_KEY_ERROR).json({
                    status: false,
                    message: 'Trainer with this email already exists'
                });
                return;
            }
            // Create new trainer
            const trainerId = new mongoose_1.default.Types.ObjectId();
            const token = createToken({
                _id: trainerId,
                email: req.body.email,
                role: 'trainer'
            });
            // Use fullName directly as name
            const name = req.body.fullName.trim();
            const completedStages = [1];
            const signupProgress = calculateProgress(completedStages);
            const currentStage = 2;
            const status = 'pending';
            const trainerData = {
                _id: trainerId,
                name: name,
                email: req.body.email,
                password: password_hash_1.default.generate(req.body.password, { saltLength: 10 }),
                phoneNumber: `${req.body.phone.countryCode}${req.body.phone.number}`,
                profileImage: req.body.profilePicture,
                // KYC data
                panCardNumber: (_a = req.body.panDetails) === null || _a === void 0 ? void 0 : _a.number,
                panCardImage: (_b = req.body.panDetails) === null || _b === void 0 ? void 0 : _b.image,
                aadharNumber: (_c = req.body.aadharDetails) === null || _c === void 0 ? void 0 : _c.number,
                aadharImage: (_d = req.body.aadharDetails) === null || _d === void 0 ? void 0 : _d.image,
                bankAccountNumber: (_e = req.body.bankDetails) === null || _e === void 0 ? void 0 : _e.accountNumber,
                accountHolderName: (_f = req.body.bankDetails) === null || _f === void 0 ? void 0 : _f.accountHolderName, // ✅ Added
                bankName: (_g = req.body.bankDetails) === null || _g === void 0 ? void 0 : _g.bankName, // ✅ Added
                branchName: (_h = req.body.bankDetails) === null || _h === void 0 ? void 0 : _h.branchName, // ✅ Added
                bankIFSCCode: (_j = req.body.bankDetails) === null || _j === void 0 ? void 0 : _j.ifscCode,
                cancelledChequeImage: req.body.cancelChequeOrPassbookImage,
                // Address data (save full object, not just address string)
                currentAddress: (_k = req.body.currentAddress) === null || _k === void 0 ? void 0 : _k.address,
                permanentAddress: (_l = req.body.permanentAddress) === null || _l === void 0 ? void 0 : _l.address,
                // Professional data
                resume: req.body.resume,
                token,
                signupProgress,
                completedStages,
                currentStage,
                isVerified: false,
                status
            };
            const trainerModel = new Trainer_1.default(trainerData);
            trainerModel.save()
                .then(() => {
                const response = {
                    status: true,
                    message: 'Stage 1 completed successfully. You can now access the dashboard.',
                    data: {
                        _id: trainerId.toString(), // ✅ Added trainer ID
                        name: trainerData.name,
                        email: trainerData.email,
                        phoneNumber: trainerData.phoneNumber,
                        profileImage: trainerData.profileImage,
                        signupProgress: trainerData.signupProgress,
                        completedStages: trainerData.completedStages,
                        currentStage: trainerData.currentStage,
                        isVerified: trainerData.isVerified,
                        status: trainerData.status,
                        token: trainerData.token,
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
// Stage 2: Education Information (after dashboard access)
const signupStage2 = (req, res) => {
    const validationRules = {
        education: 'required|array',
        'education.*.degree': 'string',
        'education.*.institution': 'string',
        'education.*.studyType': 'string',
        'education.*.startDate': 'string',
        'education.*.endDate': 'string',
        'education.*.document': 'string',
        'education.*.fieldOfStudy': 'string'
    };
    (0, ErrorHandler_1.InputValidator)(req.body, validationRules)
        .then(() => {
        var _a;
        const trainerId = (_a = req.User) === null || _a === void 0 ? void 0 : _a._id;
        if (!trainerId) {
            res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
                status: false,
                message: 'Authentication required'
            });
            return;
        }
        Trainer_1.default.findById(trainerId)
            .then((trainer) => {
            if (!trainer) {
                res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Trainer not found'
                });
                return;
            }
            const updatedCompletedStages = mergeCompletedStages(trainer.completedStages, 2);
            const signupProgress = calculateProgress(updatedCompletedStages);
            // Update trainer with stage 2 data (education)
            const updateData = {
                education: req.body.education,
                signupProgress,
                completedStages: updatedCompletedStages,
                currentStage: 3
            };
            Trainer_1.default.findByIdAndUpdate(trainerId, { $set: updateData }, { new: true })
                .then((updatedTrainer) => {
                if (!updatedTrainer) {
                    res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                        status: false,
                        message: 'Failed to update trainer'
                    });
                    return;
                }
                const response = {
                    status: true,
                    message: 'Stage 2 (Education) completed successfully',
                    data: {
                        _id: updatedTrainer._id.toString(), // ✅ Added trainer ID
                        name: updatedTrainer.name,
                        email: updatedTrainer.email,
                        phoneNumber: updatedTrainer.phoneNumber,
                        profileImage: updatedTrainer.profileImage,
                        signupProgress: updatedTrainer.signupProgress,
                        completedStages: updatedTrainer.completedStages,
                        currentStage: updatedTrainer.currentStage,
                        isVerified: updatedTrainer.isVerified,
                        status: updatedTrainer.status,
                        token: updatedTrainer.token,
                        message: 'Education information saved successfully',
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
// Stage 3: Working Details (after dashboard access)
const signupStage3 = (req, res) => {
    const validationRules = {
        expertiseLevel: 'array',
        totalYearsExperience: 'numeric',
        totalMonthsExperience: 'numeric',
        linkedin: 'string',
        'WorkingDetails.companyName': 'string',
        'WorkingDetails.designation': 'string',
        'WorkingDetails.startDate': 'string',
        'WorkingDetails.endDate': 'string',
        relievingLetter: 'string',
        expertiseAreas: 'array'
    };
    (0, ErrorHandler_1.InputValidator)(req.body, validationRules)
        .then(() => {
        var _a;
        const trainerId = (_a = req.User) === null || _a === void 0 ? void 0 : _a._id;
        if (!trainerId) {
            res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
                status: false,
                message: 'Authentication required'
            });
            return;
        }
        Trainer_1.default.findById(trainerId)
            .then((trainer) => {
            if (!trainer) {
                res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Trainer not found'
                });
                return;
            }
            // Convert expertiseAreas string IDs to ObjectIds
            const expertiseAreaIds = Array.isArray(req.body.expertiseAreas)
                ? req.body.expertiseAreas.reduce((acc, id) => {
                    if (mongoose_1.default.Types.ObjectId.isValid(id)) {
                        acc.push(new mongoose_1.default.Types.ObjectId(id));
                    }
                    return acc;
                }, [])
                : [];
            const updatedCompletedStages = mergeCompletedStages(trainer.completedStages, 3);
            const signupProgress = calculateProgress(updatedCompletedStages);
            // Update trainer with stage 3 data (working details)
            const updateData = {
                expertiseLevel: req.body.expertiseLevel,
                totalYearsExperience: req.body.totalYearsExperience,
                totalMonthsExperience: req.body.totalMonthsExperience,
                linkedin: req.body.linkedin,
                WorkingDetails: req.body.WorkingDetails,
                relievingLetter: req.body.relievingLetter,
                expertiseAreas: expertiseAreaIds,
                signupProgress,
                completedStages: updatedCompletedStages,
                currentStage: 4
            };
            Trainer_1.default.findByIdAndUpdate(trainerId, { $set: updateData }, { new: true })
                .then((updatedTrainer) => {
                if (!updatedTrainer) {
                    res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                        status: false,
                        message: 'Failed to update trainer'
                    });
                    return;
                }
                const response = {
                    status: true,
                    message: 'Stage 3 (Working Details) completed successfully',
                    data: {
                        _id: updatedTrainer._id.toString(), // ✅ Added trainer ID
                        name: updatedTrainer.name,
                        email: updatedTrainer.email,
                        phoneNumber: updatedTrainer.phoneNumber,
                        profileImage: updatedTrainer.profileImage,
                        signupProgress: updatedTrainer.signupProgress,
                        completedStages: updatedTrainer.completedStages,
                        currentStage: updatedTrainer.currentStage,
                        isVerified: updatedTrainer.isVerified,
                        status: updatedTrainer.status,
                        token: updatedTrainer.token,
                        message: 'Working details saved successfully',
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
// Stage 4: Certificates (final stage)
const signupStage4 = (req, res) => {
    const validationRules = {
        certificates: 'required|array',
        'certificates.*.title': 'string',
        'certificates.*.organisation': 'string',
        'certificates.*.issueDate': 'string',
        'certificates.*.expiryDate': 'string'
    };
    (0, ErrorHandler_1.InputValidator)(req.body, validationRules)
        .then(() => {
        var _a;
        const trainerId = (_a = req.User) === null || _a === void 0 ? void 0 : _a._id;
        if (!trainerId) {
            res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
                status: false,
                message: 'Authentication required'
            });
            return;
        }
        Trainer_1.default.findById(trainerId)
            .then((trainer) => {
            if (!trainer) {
                res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Trainer not found'
                });
                return;
            }
            const updatedCompletedStages = mergeCompletedStages(trainer.completedStages, 4);
            const signupProgress = calculateProgress(updatedCompletedStages);
            // Update trainer with stage 4 data (certificates)
            const updateData = {
                certificates: req.body.certificates,
                signupProgress,
                completedStages: updatedCompletedStages,
                currentStage: 5
            };
            Trainer_1.default.findByIdAndUpdate(trainerId, { $set: updateData }, { new: true })
                .then((updatedTrainer) => {
                if (!updatedTrainer) {
                    res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                        status: false,
                        message: 'Failed to update trainer'
                    });
                    return;
                }
                const response = {
                    status: true,
                    message: 'Stage 4 (Certificates) completed successfully',
                    data: {
                        _id: updatedTrainer._id.toString(), // ✅ Added trainer ID
                        name: updatedTrainer.name,
                        email: updatedTrainer.email,
                        phoneNumber: updatedTrainer.phoneNumber,
                        profileImage: updatedTrainer.profileImage,
                        signupProgress: updatedTrainer.signupProgress,
                        completedStages: updatedTrainer.completedStages,
                        currentStage: updatedTrainer.currentStage,
                        isVerified: updatedTrainer.isVerified,
                        status: updatedTrainer.status,
                        token: updatedTrainer.token,
                        message: 'Certificates saved successfully',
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
// Stage 5: Training Portfolio (final stage)
const signupStage5 = (req, res) => {
    var _a;
    const trainerId = (_a = req.User) === null || _a === void 0 ? void 0 : _a._id;
    if (!trainerId) {
        res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
            status: false,
            message: 'Authentication required'
        });
        return;
    }
    Trainer_1.default.findById(trainerId)
        .then((trainer) => {
        if (!trainer) {
            res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Trainer not found'
            });
            return;
        }
        const trainingPictures = Array.isArray(req.body.trainingPictures)
            ? req.body.trainingPictures.filter((picture) => typeof picture === 'string' && picture.trim() !== '')
            : undefined;
        const testimonials = Array.isArray(req.body.testimonials)
            ? req.body.testimonials
                .filter((testimonial) => {
                if (!testimonial) {
                    return false;
                }
                const fields = [testimonial.name, testimonial.contactNo, testimonial.organization, testimonial.designation];
                return fields.some((value) => typeof value === 'string' && value.trim() !== '');
            })
                .map((testimonial) => ({
                clientName: testimonial === null || testimonial === void 0 ? void 0 : testimonial.name,
                name: testimonial === null || testimonial === void 0 ? void 0 : testimonial.name,
                clientContactNo: testimonial === null || testimonial === void 0 ? void 0 : testimonial.contactNo,
                contactNo: testimonial === null || testimonial === void 0 ? void 0 : testimonial.contactNo,
                clientCompany: testimonial === null || testimonial === void 0 ? void 0 : testimonial.organization,
                organization: testimonial === null || testimonial === void 0 ? void 0 : testimonial.organization,
                clientDesignation: testimonial === null || testimonial === void 0 ? void 0 : testimonial.designation,
                designation: testimonial === null || testimonial === void 0 ? void 0 : testimonial.designation
            }))
            : undefined;
        let parsedMedical;
        if (typeof req.body.hasMedicalProblem === 'boolean') {
            parsedMedical = req.body.hasMedicalProblem;
        }
        else if (typeof req.body.hasMedicalProblem === 'string' && req.body.hasMedicalProblem.trim() !== '') {
            parsedMedical = req.body.hasMedicalProblem.toLowerCase() === 'true';
        }
        let averageMonthlySessionsNumeric;
        if (typeof req.body.avgMonthlySessions === 'number') {
            averageMonthlySessionsNumeric = req.body.avgMonthlySessions;
        }
        else if (typeof req.body.avgMonthlySessions === 'string' && req.body.avgMonthlySessions.trim() !== '') {
            const parsed = Number(req.body.avgMonthlySessions);
            if (Number.isFinite(parsed)) {
                averageMonthlySessionsNumeric = parsed;
            }
        }
        const updatedCompletedStages = mergeCompletedStages(trainer.completedStages, 5);
        const signupProgress = calculateProgress(updatedCompletedStages);
        const updateData = {
            gigTrainingReason: req.body.gigTrainingReason,
            whyProceedWithGigTraining: req.body.gigTrainingReason,
            avgMonthlySessions: req.body.avgMonthlySessions,
            averageMonthlySessions: averageMonthlySessionsNumeric,
            opportunitySource: req.body.opportunitySource,
            howDidYouKnowAboutOpportunity: req.body.opportunitySource,
            opportunitySourceOther: req.body.opportunitySourceOther,
            fatherName: req.body.fatherName,
            motherName: req.body.motherName,
            hasMedicalProblem: parsedMedical,
            professionalAchievements: req.body.professionalAchievements,
            trainingPictures,
            trainingImages: trainingPictures,
            testimonials,
            signupProgress,
            completedStages: updatedCompletedStages,
            currentStage: 5,
            status: 'pending'
        };
        Object.keys(updateData).forEach((key) => {
            if (updateData[key] === undefined) {
                delete updateData[key];
            }
        });
        Trainer_1.default.findByIdAndUpdate(trainerId, { $set: updateData }, { new: true })
            .then((updatedTrainer) => {
            if (!updatedTrainer) {
                res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Failed to update trainer'
                });
                return;
            }
            const response = {
                status: true,
                message: 'Congratulations! All signup stages completed successfully. Your profile is pending admin approval.',
                data: {
                    _id: updatedTrainer._id.toString(),
                    name: updatedTrainer.name,
                    email: updatedTrainer.email,
                    phoneNumber: updatedTrainer.phoneNumber,
                    profileImage: updatedTrainer.profileImage,
                    signupProgress: updatedTrainer.signupProgress,
                    completedStages: updatedTrainer.completedStages,
                    currentStage: updatedTrainer.currentStage,
                    isVerified: updatedTrainer.isVerified,
                    status: updatedTrainer.status,
                    token: updatedTrainer.token,
                    message: 'Account setup completed successfully. Awaiting admin approval.',
                    isCompleted: true
                }
            };
            res.status(ResponseCode_1.ResponseCode.SUCCESS).json(response);
        })
            .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
    })
        .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
};
// Login
const login = (req, res) => {
    (0, ErrorHandler_1.InputValidator)(req.body, {
        email: 'required|email',
        password: 'required|string'
    })
        .then(() => {
        const { email, password } = req.body;
        Trainer_1.default.findOne({ email })
            .then((trainer) => {
            if (!trainer || !trainer.comparePassword || !trainer.comparePassword(password)) {
                res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
                    status: false,
                    message: 'Invalid email or password'
                });
                return;
            }
            // Generate new token
            const token = createToken({
                _id: trainer._id,
                email: trainer.email,
                role: 'trainer'
            });
            // Update token in database using findByIdAndUpdate to avoid validation issues
            Trainer_1.default.findByIdAndUpdate(trainer._id, { token: token }, { new: true, runValidators: false })
                .then((updatedTrainer) => {
                if (!updatedTrainer) {
                    res.status(ResponseCode_1.ResponseCode.SERVER_ERROR).json({
                        status: false,
                        message: 'Failed to update trainer profile. Please try again.'
                    });
                    return;
                }
                // Continue with successful login response
                const trainerData = updatedTrainer.toObject();
                const response = {
                    status: true,
                    message: 'Login successful',
                    data: {
                        name: trainerData.name || 'Not provided',
                        email: trainerData.email,
                        phoneNumber: trainerData.phoneNumber || 'Not provided',
                        profileImage: trainerData.profileImage,
                        signupProgress: typeof trainerData.signupProgress === 'number'
                            ? trainerData.signupProgress
                            : calculateProgress(trainerData.completedStages || []),
                        completedStages: trainerData.completedStages || [1],
                        currentStage: trainerData.currentStage || 2,
                        isVerified: trainerData.isVerified || false,
                        status: trainerData.status || 'pending',
                        token,
                        // Include additional profile data if available (only fields defined in TrainerLoginResponse)
                        panCardNumber: trainerData.panCardNumber,
                        aadharNumber: trainerData.aadharNumber,
                        permanentAddress: trainerData.permanentAddress,
                        currentAddress: trainerData.currentAddress,
                        resume: trainerData.resume,
                        latestQualification: trainerData.latestQualification,
                        totalYearsExperience: trainerData.totalYearsExperience
                    }
                };
                res.status(ResponseCode_1.ResponseCode.SUCCESS).json(response);
            })
                .catch((error) => {
                console.error('Error updating trainer:', error);
                res.status(ResponseCode_1.ResponseCode.SERVER_ERROR).json({
                    status: false,
                    message: 'Failed to update trainer profile. Please try again.'
                });
            });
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
    const trainerId = (_a = req.User) === null || _a === void 0 ? void 0 : _a._id;
    if (!trainerId) {
        res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
            status: false,
            message: 'Authentication required'
        });
        return;
    }
    Trainer_1.default.findById(trainerId)
        .then((trainer) => {
        if (!trainer) {
            res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Trainer not found'
            });
            return;
        }
        const response = {
            status: true,
            message: 'Progress retrieved successfully',
            data: {
                signupProgress: trainer.signupProgress,
                completedStages: trainer.completedStages,
                currentStage: trainer.currentStage,
                totalStages: TOTAL_STAGES,
                stageNames: STAGE_NAMES
            }
        };
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json(response);
    })
        .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
};
const TrainerAuthController = {
    signupStage1,
    signupStage2,
    signupStage3,
    signupStage4,
    signupStage5,
    login,
    getProgress
};
exports.default = TrainerAuthController;

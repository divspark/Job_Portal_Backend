"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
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
const ErrorHandler_1 = require("../../Lib/Utils/ErrorHandler");
const ResponseCode_1 = require("../../Lib/Utils/ResponseCode");
const Trainer_1 = __importDefault(require("../../Model/Trainer"));
const TrainingApplication_1 = __importStar(require("../../Model/TrainingApplication"));
const Dropdown_1 = __importDefault(require("../../Model/Dropdown"));
const populateLanguagesFluent = (languagesFluent) => __awaiter(void 0, void 0, void 0, function* () {
    if (!languagesFluent || languagesFluent.length === 0) {
        return [];
    }
    try {
        const languageDropdown = yield Dropdown_1.default.findOne({
            dropdownId: 'languages',
            isActive: true
        });
        if (!languageDropdown) {
            return languagesFluent.map((id) => { var _a; return ((_a = id === null || id === void 0 ? void 0 : id.toString) === null || _a === void 0 ? void 0 : _a.call(id)) || String(id); });
        }
        return languagesFluent.map((id) => {
            var _a;
            const languageValue = languageDropdown.values.find((v) => { var _a; return (v === null || v === void 0 ? void 0 : v._id) && v._id.toString() === ((_a = id === null || id === void 0 ? void 0 : id.toString) === null || _a === void 0 ? void 0 : _a.call(id)); });
            return languageValue || ((_a = id === null || id === void 0 ? void 0 : id.toString) === null || _a === void 0 ? void 0 : _a.call(id)) || String(id);
        });
    }
    catch (error) {
        console.error('Error populating languages fluent:', error);
        return languagesFluent.map((id) => { var _a; return ((_a = id === null || id === void 0 ? void 0 : id.toString) === null || _a === void 0 ? void 0 : _a.call(id)) || String(id); });
    }
});
// Helper function to populate expertise areas from dropdown
const populateExpertiseAreas = (expertiseAreaIds) => __awaiter(void 0, void 0, void 0, function* () {
    if (!expertiseAreaIds || expertiseAreaIds.length === 0) {
        return [];
    }
    try {
        // Get the expertise-area dropdown once
        const expertiseDropdown = yield Dropdown_1.default.findOne({
            dropdownId: 'expertise-area',
            isActive: true
        });
        if (!expertiseDropdown) {
            return expertiseAreaIds.map((id) => ({
                _id: id.toString(),
                skillName: 'Unknown',
                isActive: false
            }));
        }
        // Map IDs to expertise values
        return expertiseAreaIds.map((id) => {
            const expertiseValue = expertiseDropdown.values.find((v) => v._id && v._id.toString() === id.toString());
            return {
                _id: id.toString(),
                skillName: expertiseValue ? expertiseValue.label : 'Unknown',
                isActive: expertiseValue ? expertiseValue.isActive : false
            };
        });
    }
    catch (error) {
        console.error('Error populating expertise areas:', error);
        return expertiseAreaIds.map((id) => ({
            _id: id.toString(),
            skillName: 'Unknown',
            isActive: false
        }));
    }
});
// Helper function to format trainer response (async version with expertise areas)
const formatTrainerResponseWithExpertise = (trainer) => __awaiter(void 0, void 0, void 0, function* () {
    const populatedExpertiseAreas = yield populateExpertiseAreas(trainer.expertiseAreas);
    const populatedLanguages = yield populateLanguagesFluent(trainer.languagesFluent);
    return formatTrainerResponse(trainer, populatedExpertiseAreas, populatedLanguages);
});
// Helper function to format trainer response
const formatTrainerResponse = (trainer, populatedExpertiseAreas, populatedLanguages) => {
    var _a, _b, _c;
    return ({
        _id: trainer._id.toString(),
        name: trainer.name || '',
        email: trainer.email || '',
        profileImage: trainer.profileImage || '',
        phoneNumber: trainer.phoneNumber || '',
        // Personal Information
        aboutMe: trainer.aboutMe || '',
        dob: trainer.dob ? trainer.dob.toISOString() : undefined,
        gender: trainer.gender || '',
        maritalStatus: trainer.maritalStatus || '',
        fatherName: trainer.fatherName || '',
        motherName: trainer.motherName || '',
        hasMedicalProblem: trainer.hasMedicalProblem || false,
        medicalProblemDetails: trainer.medicalProblemDetails || '',
        // Stage 2: KYC Information (flat for backward compatibility)
        panCardNumber: trainer.panCardNumber || '',
        panCardImage: trainer.panCardImage || '',
        aadharNumber: trainer.aadharNumber || '',
        aadharImage: trainer.aadharImage || '',
        bankAccountNumber: trainer.bankAccountNumber || '',
        bankIFSCCode: trainer.bankIFSCCode || '',
        bankName: trainer.bankName || '',
        accountHolderName: trainer.accountHolderName || '',
        branchName: trainer.branchName || '',
        cancelledChequeImage: trainer.cancelledChequeImage || '',
        // KYC Details (nested structure for frontend profile page)
        kycDetails: {
            panDetails: {
                number: trainer.panCardNumber || '',
                image: trainer.panCardImage || ''
            },
            aadharDetails: {
                number: trainer.aadharNumber || '',
                image: trainer.aadharImage || ''
            },
            bankDetails: {
                accountNumber: trainer.bankAccountNumber || '',
                ifscCode: trainer.bankIFSCCode || '',
                bankName: trainer.bankName || '',
                accountHolderName: trainer.accountHolderName || '',
                branchName: trainer.branchName || ''
            },
            cancelChequeOrPassbookImage: trainer.cancelledChequeImage || ''
        },
        // Stage 2: Education (from frontend)
        education: trainer.education || [],
        // Stage 3: Address Information
        currentAddress: trainer.currentAddress || '',
        permanentAddress: trainer.permanentAddress || '',
        // Stage 3: Working/Experience (from frontend)
        WorkingDetails: trainer.WorkingDetails || undefined,
        totalMonthsExperience: trainer.totalMonthsExperience || 0,
        linkedin: trainer.linkedin || '',
        relievingLetter: trainer.relievingLetter || '',
        // Stage 4: Certificates (from frontend)
        certificates: trainer.certificates || [],
        // Stage 4: Professional Information
        resume: trainer.resume || '',
        latestQualification: trainer.latestQualification || '',
        qualificationDocuments: trainer.qualificationDocuments || [],
        expertiseAreas: populatedExpertiseAreas || [],
        customExpertiseAreas: trainer.customExpertiseAreas || [],
        totalYearsExperience: trainer.totalYearsExperience || 0,
        expertiseLevel: trainer.expertiseLevel || [],
        industryExperience: trainer.industryExperience || [],
        languagesFluent: (_a = populatedLanguages !== null && populatedLanguages !== void 0 ? populatedLanguages : trainer.languagesFluent) !== null && _a !== void 0 ? _a : [],
        certifications: trainer.certifications || [],
        // Additional Professional Fields
        professionalAchievements: trainer.professionalAchievements || '',
        // Training-specific fields
        whyProceedWithGigTraining: trainer.whyProceedWithGigTraining || '',
        averageMonthlySessions: trainer.averageMonthlySessions || 0,
        howDidYouKnowAboutOpportunity: trainer.howDidYouKnowAboutOpportunity || '',
        gigTrainingReason: trainer.gigTrainingReason || trainer.whyProceedWithGigTraining || '',
        avgMonthlySessions: (_c = (_b = trainer.avgMonthlySessions) !== null && _b !== void 0 ? _b : trainer.averageMonthlySessions) !== null && _c !== void 0 ? _c : '',
        opportunitySource: trainer.opportunitySource || trainer.howDidYouKnowAboutOpportunity || '',
        opportunitySourceOther: trainer.opportunitySourceOther || '',
        // Testimonials and Training Images
        testimonials: trainer.testimonials || [],
        trainingImages: trainer.trainingImages || [],
        trainingPictures: trainer.trainingPictures || trainer.trainingImages || [],
        // Progress & Status
        signupProgress: trainer.signupProgress || 0,
        completedStages: trainer.completedStages || [],
        currentStage: trainer.currentStage || 1,
        status: trainer.status || 'pending',
        isVerified: trainer.isVerified || false,
        createdAt: trainer.createdAt.toISOString(),
        updatedAt: trainer.updatedAt.toISOString()
    });
};
// Get All Trainers List
const getAllTrainers = (req, res) => {
    var _a;
    const currentAdmin = req.User;
    // Check if current admin has trainer-management feature
    if (!currentAdmin || !((_a = currentAdmin.allowedFeatures) === null || _a === void 0 ? void 0 : _a.includes('trainer-management'))) {
        res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
            status: false,
            message: 'You do not have permission to access trainer management'
        });
        return;
    }
    const page = parseInt(String(req.query.page || '1')) || 1;
    const limit = parseInt(String(req.query.limit || '10')) || 10;
    const skip = (page - 1) * limit;
    // Build filter query
    const filter = {};
    // Status filter
    if (req.query.status) {
        filter.status = req.query.status;
    }
    // Signup stage filter
    if (req.query.signupStage) {
        filter.currentStage = req.query.signupStage;
    }
    // Verification filter
    if (req.query.isVerified !== undefined) {
        filter.isVerified = String(req.query.isVerified) === 'true';
    }
    // Specialization filter - search in expertiseAreas and customExpertiseAreas
    if (req.query.specialization) {
        const specializationRegex = new RegExp(req.query.specialization, 'i');
        filter.$or = filter.$or || [];
        filter.$or.push({ expertiseAreas: { $elemMatch: { $regex: specializationRegex } } }, { customExpertiseAreas: { $elemMatch: { $regex: specializationRegex } } });
    }
    // Search filter
    if (req.query.search) {
        const searchConditions = [
            { name: { $regex: req.query.search, $options: 'i' } },
            { email: { $regex: req.query.search, $options: 'i' } }
        ];
        if (filter.$or) {
            // If specialization filter already set $or, combine with AND
            filter.$and = [
                { $or: filter.$or },
                { $or: searchConditions }
            ];
            delete filter.$or;
        }
        else {
            filter.$or = searchConditions;
        }
    }
    // Build sort query
    const sortBy = req.query.sortBy || 'createdAt';
    const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;
    const sort = {};
    sort[sortBy] = sortOrder;
    Promise.all([
        Trainer_1.default.find(filter)
            .sort(sort)
            .skip(skip)
            .limit(limit),
        Trainer_1.default.countDocuments(filter)
    ])
        .then((_a) => __awaiter(void 0, [_a], void 0, function* ([trainers, totalTrainers]) {
        const totalPages = Math.ceil(totalTrainers / limit);
        // Format trainers with populated expertise areas
        const formattedTrainers = yield Promise.all(trainers.map(formatTrainerResponseWithExpertise));
        const response = {
            status: true,
            message: 'Trainers retrieved successfully',
            data: {
                trainers: formattedTrainers,
                pagination: {
                    currentPage: page,
                    totalPages,
                    totalTrainers,
                    hasNextPage: page < totalPages,
                    hasPrevPage: page > 1
                }
            }
        };
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json(response);
    }))
        .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
};
// Get Trainer Statistics
const getTrainerStats = (req, res) => {
    var _a;
    const currentAdmin = req.User;
    // Check if current admin has trainer-management feature
    if (!currentAdmin || !((_a = currentAdmin.allowedFeatures) === null || _a === void 0 ? void 0 : _a.includes('trainer-management'))) {
        res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
            status: false,
            message: 'You do not have permission to access trainer management'
        });
        return;
    }
    Promise.all([
        Trainer_1.default.countDocuments(),
        Trainer_1.default.countDocuments({ status: 'active' }),
        Trainer_1.default.countDocuments({ status: 'inactive' }),
        Trainer_1.default.countDocuments({ status: 'pending' }),
        Trainer_1.default.countDocuments({ status: 'blocked' }),
        Trainer_1.default.countDocuments({ isVerified: true }),
        Trainer_1.default.countDocuments({ isVerified: false }),
        Trainer_1.default.countDocuments({ currentStage: 1 }),
        Trainer_1.default.countDocuments({ currentStage: 2 }),
        Trainer_1.default.countDocuments({ currentStage: 3 }),
        Trainer_1.default.countDocuments({ currentStage: 4 }),
        Trainer_1.default.countDocuments({ currentStage: 5 }),
        Trainer_1.default.countDocuments({ signupProgress: 100 }),
        Trainer_1.default.find()
            .sort({ createdAt: -1 })
            .limit(5)
    ])
        .then((_a) => __awaiter(void 0, [_a], void 0, function* ([totalTrainers, activeTrainers, inactiveTrainers, pendingTrainers, blockedTrainers, verifiedTrainers, unverifiedTrainers, stage1, stage2, stage3, stage4, stage5, completed, recentRegistrations]) {
        // Format recent registrations with populated expertise areas
        const formattedRecentRegistrations = yield Promise.all(recentRegistrations.map(formatTrainerResponseWithExpertise));
        const response = {
            status: true,
            message: 'Trainer statistics retrieved successfully',
            data: {
                totalTrainers,
                activeTrainers,
                inactiveTrainers,
                pendingTrainers,
                blockedTrainers,
                verifiedTrainers,
                unverifiedTrainers,
                stageDistribution: {
                    stage1,
                    stage2,
                    stage3,
                    stage4,
                    stage5,
                    completed
                },
                recentRegistrations: formattedRecentRegistrations
            }
        };
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json(response);
    }))
        .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
};
// Get Single Trainer Details
const getTrainerById = (req, res) => {
    var _a;
    const currentAdmin = req.User;
    // Check if current admin has trainer-management feature
    if (!currentAdmin || !((_a = currentAdmin.allowedFeatures) === null || _a === void 0 ? void 0 : _a.includes('trainer-management'))) {
        res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
            status: false,
            message: 'You do not have permission to access trainer management'
        });
        return;
    }
    const trainerId = req.params.id;
    Trainer_1.default.findById(trainerId)
        .then((trainer) => __awaiter(void 0, void 0, void 0, function* () {
        var _a, _b, _c, _d, _e;
        if (!trainer) {
            res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Trainer not found'
            });
            return;
        }
        // Get training application statistics for this trainer
        const applicationStats = yield TrainingApplication_1.default.aggregate([
            {
                $match: {
                    applicantId: trainer._id,
                    isActive: true
                }
            },
            {
                $group: {
                    _id: null,
                    totalApplications: { $sum: 1 },
                    pending: {
                        $sum: {
                            $cond: [{ $eq: ['$status', TrainingApplication_1.TrainingApplicationStatus.PENDING] }, 1, 0]
                        }
                    },
                    shortlisted: {
                        $sum: {
                            $cond: [{ $eq: ['$status', TrainingApplication_1.TrainingApplicationStatus.SHORTLISTED] }, 1, 0]
                        }
                    },
                    approved: {
                        $sum: {
                            $cond: [{ $eq: ['$status', TrainingApplication_1.TrainingApplicationStatus.APPROVED] }, 1, 0]
                        }
                    },
                    enrolled: {
                        $sum: {
                            $cond: [{ $eq: ['$status', TrainingApplication_1.TrainingApplicationStatus.ENROLLED] }, 1, 0]
                        }
                    },
                    completed: {
                        $sum: {
                            $cond: [{ $eq: ['$status', TrainingApplication_1.TrainingApplicationStatus.COMPLETED] }, 1, 0]
                        }
                    },
                    rejected: {
                        $sum: {
                            $cond: [{ $eq: ['$status', TrainingApplication_1.TrainingApplicationStatus.REJECTED] }, 1, 0]
                        }
                    },
                    hold: {
                        $sum: {
                            $cond: [{ $eq: ['$status', TrainingApplication_1.TrainingApplicationStatus.HOLD] }, 1, 0]
                        }
                    },
                    dropped: {
                        $sum: {
                            $cond: [{ $eq: ['$status', TrainingApplication_1.TrainingApplicationStatus.DROPPED] }, 1, 0]
                        }
                    }
                }
            }
        ]);
        const appStatsAggregate = applicationStats[0] || {
            totalApplications: 0,
            pending: 0,
            shortlisted: 0,
            approved: 0,
            enrolled: 0,
            completed: 0,
            rejected: 0,
            hold: 0,
            dropped: 0
        };
        const appStats = Object.assign(Object.assign({}, appStatsAggregate), { selected: ((_a = appStatsAggregate.approved) !== null && _a !== void 0 ? _a : 0) +
                ((_b = appStatsAggregate.enrolled) !== null && _b !== void 0 ? _b : 0) +
                ((_c = appStatsAggregate.completed) !== null && _c !== void 0 ? _c : 0) });
        const formattedTrainer = yield formatTrainerResponseWithExpertise(trainer);
        const response = {
            status: true,
            message: 'Trainer retrieved successfully',
            data: Object.assign(Object.assign({}, formattedTrainer), { 
                // Application statistics
                totalApplications: appStats.totalApplications, acceptedApplications: appStats.selected, rejectedApplications: appStats.rejected, holdUnderReview: ((_d = appStats.pending) !== null && _d !== void 0 ? _d : 0) + ((_e = appStats.hold) !== null && _e !== void 0 ? _e : 0), 
                // Detailed stats
                applicationStats: {
                    total: appStats.totalApplications,
                    pending: appStats.pending,
                    shortlisted: appStats.shortlisted,
                    approved: appStats.approved,
                    enrolled: appStats.enrolled,
                    completed: appStats.completed,
                    selected: appStats.selected,
                    rejected: appStats.rejected,
                    hold: appStats.hold,
                    dropped: appStats.dropped
                } })
        };
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json(response);
    }))
        .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
};
const TrainerManagementController = {
    getAllTrainers,
    getTrainerStats,
    getTrainerById
};
exports.default = TrainerManagementController;

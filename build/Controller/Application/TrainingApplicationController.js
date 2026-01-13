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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const TrainingApplication_1 = __importStar(require("../../Model/TrainingApplication"));
const Training_1 = __importDefault(require("../../Model/Training"));
const ResponseCode_1 = require("../../Lib/Utils/ResponseCode");
const ErrorHandler_1 = require("../../Lib/Utils/ErrorHandler");
// Apply for training (Trainer direct application)
const applyForTraining = (req, res) => {
    (0, ErrorHandler_1.InputValidator)(req.body, {
        trainingId: 'required|string',
        motivationLetter: 'string|max:2000',
        resume: 'string',
        portfolio: 'string',
        teachingExperience: 'numeric|min:0',
        relevantExperience: 'numeric|min:0',
        availabilityDate: 'date'
    })
        .then(() => {
        const trainer = req.User; // From middleware
        const trainingId = new mongoose_1.default.Types.ObjectId(req.body.trainingId);
        // Check if training exists and is active
        Training_1.default.findById(trainingId)
            .then((training) => {
            if (!training) {
                res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Training not found'
                });
                return;
            }
            if (training.status !== 'active') {
                res.status(ResponseCode_1.ResponseCode.BAD_REQUEST).json({
                    status: false,
                    message: 'Training is no longer active'
                });
                return;
            }
            // Check if already applied
            TrainingApplication_1.default.findOne({
                trainingId: trainingId,
                applicantId: trainer._id,
                isActive: true
            })
                .then((existingApplication) => {
                if (existingApplication) {
                    res.status(ResponseCode_1.ResponseCode.BAD_REQUEST).json({
                        status: false,
                        message: 'You have already applied for this training'
                    });
                    return;
                }
                // Create new application
                const application = new TrainingApplication_1.default({
                    trainingId: trainingId,
                    applicantId: trainer._id,
                    applicantType: 'trainer',
                    motivationLetter: req.body.motivationLetter,
                    resume: req.body.resume,
                    portfolio: req.body.portfolio,
                    teachingExperience: req.body.teachingExperience,
                    relevantExperience: req.body.relevantExperience,
                    availabilityDate: req.body.availabilityDate,
                    applicationDate: new Date(),
                    status: TrainingApplication_1.TrainingApplicationStatus.PENDING,
                    statusHistory: [{
                            status: TrainingApplication_1.TrainingApplicationStatus.PENDING,
                            changedAt: new Date(),
                            changedBy: trainer._id, // Trainer's ID for initial status
                            stage: 'admin_review'
                        }]
                });
                application.save()
                    .then((savedApplication) => {
                    res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
                        status: true,
                        message: 'Training application submitted successfully',
                        data: {
                            application: formatTrainingApplicationResponse(savedApplication),
                            message: 'Your training application has been submitted and is pending admin review'
                        }
                    });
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
            message: 'Validation failed',
            error: error
        });
    });
};
// Get training applications by trainer
const getMyTrainingApplications = (req, res) => {
    const trainer = req.User;
    const page = parseInt(req.query.page || '1');
    const limit = parseInt(req.query.limit || '10');
    const skip = (page - 1) * limit;
    // Build filter
    const filter = {
        applicantId: trainer._id,
        isActive: true
    };
    if (req.query.status)
        filter.status = req.query.status;
    TrainingApplication_1.default.find(filter)
        .populate('trainingId', 'title description duration price currency category level format')
        .populate('applicantId', 'name email phoneNumber profileImage')
        .sort({ applicationDate: -1 })
        .skip(skip)
        .limit(limit)
        .then((applications) => {
        TrainingApplication_1.default.countDocuments(filter)
            .then((total) => {
            res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
                status: true,
                message: 'Training applications retrieved successfully',
                data: {
                    applications: applications.map(app => formatTrainingApplicationResponse(app)),
                    pagination: {
                        currentPage: page,
                        totalPages: Math.ceil(total / limit),
                        totalApplications: total,
                        hasNextPage: page < Math.ceil(total / limit),
                        hasPrevPage: page > 1
                    },
                    filters: {
                        status: req.query.status
                    }
                }
            });
        })
            .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
    })
        .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
};
// Helper function to format training application response
const formatTrainingApplicationResponse = (application) => {
    var _a, _b, _c, _d, _e;
    return ({
        _id: application._id.toString(),
        applicationId: application._id.toString(), // Add applicationId field for frontend compatibility
        trainingId: application.trainingId.toString(),
        applicantId: application.applicantId.toString(),
        applicantType: application.applicantType,
        motivationLetter: application.motivationLetter,
        resume: application.resume,
        portfolio: application.portfolio,
        teachingExperience: application.teachingExperience,
        relevantExperience: application.relevantExperience,
        availabilityDate: (_a = application.availabilityDate) === null || _a === void 0 ? void 0 : _a.toISOString(),
        applicationDate: application.applicationDate.toISOString(),
        status: application.status,
        statusHistory: application.statusHistory.map((history) => ({
            status: history.status,
            changedAt: history.changedAt.toISOString(),
            changedBy: history.changedBy.toString(),
            notes: history.notes,
            stage: history.stage
        })),
        adminReview: application.adminReview ? {
            reviewedBy: application.adminReview.reviewedBy ? application.adminReview.reviewedBy.toString() : null,
            reviewedAt: application.adminReview.reviewedAt ? application.adminReview.reviewedAt.toISOString() : null,
            status: application.adminReview.status,
            notes: application.adminReview.notes,
            feedback: application.adminReview.feedback
        } : undefined,
        corporateReview: application.corporateReview ? {
            reviewedBy: application.corporateReview.reviewedBy ? application.corporateReview.reviewedBy.toString() : null,
            reviewedAt: application.corporateReview.reviewedAt ? application.corporateReview.reviewedAt.toISOString() : null,
            status: application.corporateReview.status,
            notes: application.corporateReview.notes,
            feedback: application.corporateReview.feedback,
            interviewDate: (_b = application.corporateReview.interviewDate) === null || _b === void 0 ? void 0 : _b.toISOString(),
            interviewLocation: application.corporateReview.interviewLocation,
            interviewType: application.corporateReview.interviewType
        } : undefined,
        trainingDetails: application.trainingDetails ? {
            startDate: (_c = application.trainingDetails.startDate) === null || _c === void 0 ? void 0 : _c.toISOString(),
            endDate: (_d = application.trainingDetails.endDate) === null || _d === void 0 ? void 0 : _d.toISOString(),
            progress: application.trainingDetails.progress,
            completionDate: (_e = application.trainingDetails.completionDate) === null || _e === void 0 ? void 0 : _e.toISOString(),
            certificateIssued: application.trainingDetails.certificateIssued,
            certificateUrl: application.trainingDetails.certificateUrl
        } : undefined,
        isActive: application.isActive,
        isArchived: application.isArchived,
        createdAt: application.createdAt.toISOString(),
        updatedAt: application.updatedAt.toISOString(),
        // Include populated applicant data
        applicant: application.applicantId && typeof application.applicantId === 'object' ? {
            _id: application.applicantId._id.toString(),
            name: application.applicantId.name,
            email: application.applicantId.email,
            phoneNumber: application.applicantId.phoneNumber,
            profileImage: application.applicantId.profileImage
        } : undefined,
        // Include populated training data
        training: application.trainingId && typeof application.trainingId === 'object' ? {
            _id: application.trainingId._id.toString(),
            title: application.trainingId.title,
            description: application.trainingId.description,
            duration: application.trainingId.duration,
            price: application.trainingId.price,
            currency: application.trainingId.currency,
            category: application.trainingId.category,
            level: application.trainingId.level,
            format: application.trainingId.format
        } : undefined
    });
};
const TrainingApplicationController = {
    applyForTraining,
    getMyTrainingApplications
};
exports.default = TrainingApplicationController;

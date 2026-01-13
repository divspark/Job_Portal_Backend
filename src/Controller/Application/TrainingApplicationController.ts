import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { Res } from '../../Lib/DataTypes/Common';
import TrainingApplicationModel, { TrainingApplicationStatus } from '../../Model/TrainingApplication';
import TrainerModel from '../../Model/Trainer';
import TrainingModel from '../../Model/Training';
import { ResponseCode } from '../../Lib/Utils/ResponseCode';
import { InputValidator, dbError } from '../../Lib/Utils/ErrorHandler';
import {
    ApplyForTrainingRequest,
    ApplicationListRequest
} from '../../Lib/DataTypes/Requests/Application/ApplicationManagement';
import {
    ApplyForTrainingResponse,
    ApplicationListResponse
} from '../../Lib/DataTypes/Responses/Application/ApplicationManagement';

// Apply for training (Trainer direct application)
const applyForTraining = (
    req: Request<any, any, ApplyForTrainingRequest>,
    res: Response<Res<ApplyForTrainingResponse>>
): void => {
    InputValidator(req.body, {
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
            const trainingId = new mongoose.Types.ObjectId(req.body.trainingId);

            // Check if training exists and is active
            TrainingModel.findById(trainingId)
                .then((training) => {
                    if (!training) {
                        res.status(ResponseCode.NOT_FOUND_ERROR).json({
                            status: false,
                            message: 'Training not found'
                        });
                        return;
                    }

                    if ((training as any).status !== 'active') {
                        res.status(ResponseCode.BAD_REQUEST).json({
                            status: false,
                            message: 'Training is no longer active'
                        });
                        return;
                    }

                    // Check if already applied
                    TrainingApplicationModel.findOne({
                        trainingId: trainingId,
                        applicantId: trainer!._id,
                        isActive: true
                    })
                        .then((existingApplication) => {
                            if (existingApplication) {
                                res.status(ResponseCode.BAD_REQUEST).json({
                                    status: false,
                                    message: 'You have already applied for this training'
                                });
                                return;
                            }

                            // Create new application
                            const application = new TrainingApplicationModel({
                                trainingId: trainingId,
                                applicantId: trainer!._id,
                                applicantType: 'trainer',
                                motivationLetter: req.body.motivationLetter,
                                resume: req.body.resume,
                                portfolio: req.body.portfolio,
                                teachingExperience: req.body.teachingExperience,
                                relevantExperience: req.body.relevantExperience,
                                availabilityDate: req.body.availabilityDate,
                                applicationDate: new Date(),
                                status: TrainingApplicationStatus.PENDING,
                                statusHistory: [{
                                    status: TrainingApplicationStatus.PENDING,
                                    changedAt: new Date(),
                                    changedBy: trainer!._id, // Trainer's ID for initial status
                                    stage: 'admin_review'
                                }]
                            });

                            application.save()
                                .then((savedApplication) => {
                                    res.status(ResponseCode.SUCCESS).json({
                                        status: true,
                                        message: 'Training application submitted successfully',
                                        data: {
                                            application: formatTrainingApplicationResponse(savedApplication),
                                            message: 'Your training application has been submitted and is pending admin review'
                                        }
                                    });
                                })
                                .catch((error) => dbError(error, res));
                        })
                        .catch((error) => dbError(error, res));
                })
                .catch((error) => dbError(error, res));
        })
        .catch((error: any) => {
            res.status(ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: 'Validation failed',
                error: error
            });
        });
};

// Get training applications by trainer
const getMyTrainingApplications = (
    req: Request<any, any, any, ApplicationListRequest>,
    res: Response<Res<ApplicationListResponse>>
): void => {
    const trainer = req.User;
    const page = parseInt((req.query.page as any) || '1');
    const limit = parseInt((req.query.limit as any) || '10');
    const skip = (page - 1) * limit;

    // Build filter
    const filter: any = { 
        applicantId: trainer!._id,
        isActive: true 
    };

    if (req.query.status) filter.status = req.query.status;

    TrainingApplicationModel.find(filter)
        .populate('trainingId', 'title description duration price currency category level format')
        .populate('applicantId', 'name email phoneNumber profileImage')
        .sort({ applicationDate: -1 })
        .skip(skip)
        .limit(limit)
        .then((applications) => {
            TrainingApplicationModel.countDocuments(filter)
                .then((total) => {
                    res.status(ResponseCode.SUCCESS).json({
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
                .catch((error) => dbError(error, res));
        })
        .catch((error) => dbError(error, res));
};

// Helper function to format training application response
const formatTrainingApplicationResponse = (application: any): any => ({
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
    availabilityDate: application.availabilityDate?.toISOString(),
    applicationDate: application.applicationDate.toISOString(),
    status: application.status,
    statusHistory: application.statusHistory.map((history: any) => ({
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
        interviewDate: application.corporateReview.interviewDate?.toISOString(),
        interviewLocation: application.corporateReview.interviewLocation,
        interviewType: application.corporateReview.interviewType
    } : undefined,
    trainingDetails: application.trainingDetails ? {
        startDate: application.trainingDetails.startDate?.toISOString(),
        endDate: application.trainingDetails.endDate?.toISOString(),
        progress: application.trainingDetails.progress,
        completionDate: application.trainingDetails.completionDate?.toISOString(),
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

const TrainingApplicationController = {
    applyForTraining,
    getMyTrainingApplications
};

export default TrainingApplicationController;

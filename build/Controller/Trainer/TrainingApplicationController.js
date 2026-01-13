"use strict";
// TODO: Fix TrainingApplicationController compilation issues
/*
import { Request, Response } from 'express';
import { TrainingApplicationRequest, UpdateTrainingApplicationStatusRequest, AddTrainingCommunicationRequest, RateTrainingApplicationRequest } from '../../Lib/DataTypes/Requests/Trainer/TrainingApplication';
import { TrainingApplicationResponse, TrainingApplicationListResponse, TrainingApplicationStatsResponse } from '../../Lib/DataTypes/Responses/Trainer/TrainingApplication';
// TODO: Create TrainingApplicationModel
// import TrainingApplicationModel from '../../Model/TrainingApplication';
import TrainingModel from '../../Model/Training';
import TrainerModel from '../../Model/Trainer';
import CorporateModel from '../../Model/Corporate';
import { InputValidator, dbError } from '../../Lib/Utils/ErrorHandler';
import { Res } from '../../Lib/DataTypes/Common';
import { ResponseCode } from '../../Lib/Utils/ResponseCode';
import mongoose from 'mongoose';

// Apply for a training program
const applyForTraining = (
    req: Request<any, any, TrainingApplicationRequest>,
    res: Response<Res<TrainingApplicationResponse>>
): void => {
    const trainerId = (req as any).user?._id;
    
    InputValidator(req.body, {
        trainingId: 'required',
        proposedFee: 'required|numeric|min:0',
        proposedDuration: 'required|numeric|min:1',
        proposedSessionsPerWeek: 'required|numeric|min:1',
        proposedHoursPerSession: 'required|numeric|min:1',
        availableFrom: 'required|date',
        availableTo: 'date',
        trainingProposal: 'maxLength:2000',
        methodology: 'maxLength:1000',
        materialsDescription: 'maxLength:500'
    })
        .then(() => {
            // Check if training exists and is active
            TrainingModel.findById(req.body.trainingId)
                .then((training) => {
                    if (!training || training.status !== 'active') {
                        res.status(ResponseCode.NOT_FOUND_ERROR).json({
                            status: false,
                            message: 'Training program not found or not active'
                        });
                        return;
                    }

                    // Check if already applied
                    TrainingApplicationModel.findOne({
                        trainingId: req.body.trainingId,
                        trainerId: trainerId,
                        isActive: true
                    })
                        .then((existingApplication) => {
                            if (existingApplication) {
                                res.status(ResponseCode.DUPLICATE_KEY_ERROR).json({
                                    status: false,
                                    message: 'You have already applied for this training program'
                                });
                                return;
                            }

                            // Create new application
                            const applicationData = {
                                trainingId: req.body.trainingId,
                                trainerId: trainerId,
                                corporateId: training.postedBy,
                                proposedFee: req.body.proposedFee,
                                proposedDuration: req.body.proposedDuration,
                                proposedSessionsPerWeek: req.body.proposedSessionsPerWeek,
                                proposedHoursPerSession: req.body.proposedHoursPerSession,
                                availableFrom: new Date(req.body.availableFrom),
                                availableTo: req.body.availableTo ? new Date(req.body.availableTo) : undefined,
                                trainingProposal: req.body.trainingProposal,
                                methodology: req.body.methodology,
                                materialsProvided: req.body.materialsProvided || false,
                                materialsDescription: req.body.materialsDescription,
                                additionalDocuments: req.body.additionalDocuments || [],
                                communicationHistory: [{
                                    type: 'status_update',
                                    message: 'Training application submitted',
                                    sentBy: 'trainer',
                                    sentAt: new Date()
                                }]
                            };

                            const application = new TrainingApplicationModel(applicationData);
                            application.save()
                                .then((savedApplication) => {
                                    // Populate the response with training and corporate details
                                    populateTrainingApplicationResponse(savedApplication)
                                        .then((response) => {
                                            res.status(ResponseCode.SUCCESS).json({
                                                data: response,
                                                status: true,
                                                message: 'Training application submitted successfully'
                                            });
                                        });
                                })
                                .catch((error) => {
                                    dbError(error, res);
                                });
                        })
                        .catch((error) => {
                            dbError(error, res);
                        });
                })
                .catch((error) => {
                    dbError(error, res);
                });
        })
        .catch((error) => {
            res.status(ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: error
            });
        });
};

// Get training applications for a trainer
const getMyTrainingApplications = (
    req: Request,
    res: Response<Res<TrainingApplicationListResponse>>
): void => {
    const trainerId = (req as any).user?._id;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const status = req.query.status as string;

    const query: any = {
        trainerId: trainerId,
        isActive: true
    };

    if (status) {
        query.applicationStatus = status;
    }

    const skip = (page - 1) * limit;

    TrainingApplicationModel.find(query)
        .populate('trainingId', 'title description trainingMode')
        .populate('corporateId', 'basicInformation.companyName')
        .sort({ appliedAt: -1 })
        .skip(skip)
        .limit(limit)
        .then((applications) => {
            TrainingApplicationModel.countDocuments(query)
                .then((totalCount) => {
                    const totalPages = Math.ceil(totalCount / limit);
                    
                    const response: TrainingApplicationListResponse = {
                        applications: applications.map(app => ({
                            applicationId: app._id.toString(),
                            trainingId: (app.trainingId as any)._id.toString(),
                            trainingTitle: (app.trainingId as any).title,
                            corporateName: (app.corporateId as any).basicInformation.companyName,
                            applicationStatus: app.applicationStatus,
                            appliedAt: app.appliedAt.toISOString(),
                            lastStatusUpdateAt: app.lastStatusUpdateAt.toISOString(),
                            proposedFee: app.proposedFee,
                            proposedDuration: app.proposedDuration,
                            proposedSessionsPerWeek: app.proposedSessionsPerWeek,
                            proposedHoursPerSession: app.proposedHoursPerSession,
                            availableFrom: app.availableFrom.toISOString(),
                            availableTo: app.availableTo?.toISOString(),
                            trainingProposal: app.trainingProposal,
                            methodology: app.methodology,
                            materialsProvided: app.materialsProvided,
                            materialsDescription: app.materialsDescription,
                            demoSessionScheduledAt: app.demoSessionScheduledAt?.toISOString(),
                            demoSessionMode: app.demoSessionMode,
                            demoSessionLocation: app.demoSessionLocation,
                            demoSessionNotes: app.demoSessionNotes,
                            demoSessionFeedback: app.demoSessionFeedback,
                            corporateFeedback: app.corporateFeedback,
                            trainerFeedback: app.trainerFeedback,
                            corporateRating: app.corporateRating,
                            trainerRating: app.trainerRating,
                            additionalDocuments: app.additionalDocuments?.map(doc => ({
                                name: doc.name,
                                url: doc.url,
                                uploadedAt: doc.uploadedAt.toISOString()
                            })),
                            communicationHistory: app.communicationHistory?.map(comm => ({
                                type: comm.type,
                                message: comm.message,
                                sentBy: comm.sentBy,
                                sentAt: comm.sentAt.toISOString()
                            }))
                        })),
                        totalCount,
                        currentPage: page,
                        totalPages,
                        hasNextPage: page < totalPages,
                        hasPrevPage: page > 1
                    };

                    res.status(ResponseCode.SUCCESS).json({
                        data: response,
                        status: true,
                        message: 'Training applications retrieved successfully'
                    });
                });
        })
        .catch((error) => {
            dbError(error, res);
        });
};

// Get training application statistics for trainer
const getTrainingApplicationStats = (
    req: Request,
    res: Response<Res<TrainingApplicationStatsResponse>>
): void => {
    const trainerId = (req as any).user?._id;

    Promise.all([
        TrainingApplicationModel.countDocuments({ trainerId, isActive: true }),
        TrainingApplicationModel.aggregate([
            { $match: { trainerId: new mongoose.Types.ObjectId(trainerId), isActive: true } },
            { $group: { _id: '$applicationStatus', count: { $sum: 1 } } }
        ]),
        TrainingApplicationModel.find({ trainerId, isActive: true })
            .populate('trainingId', 'title')
            .populate('corporateId', 'basicInformation.companyName')
            .sort({ appliedAt: -1 })
            .limit(5),
        TrainingApplicationModel.aggregate([
            { $match: { trainerId: new mongoose.Types.ObjectId(trainerId), isActive: true } },
            { $group: { _id: null, totalFee: { $sum: '$proposedFee' }, avgFee: { $avg: '$proposedFee' } } }
        ])
    ])
        .then(([totalApplications, statusCounts, recentApplications, feeStats]) => {
            const applicationsByStatus = {
                applied: 0,
                'under-review': 0,
                shortlisted: 0,
                'demo-scheduled': 0,
                'demo-completed': 0,
                approved: 0,
                rejected: 0,
                withdrawn: 0
            };

            statusCounts.forEach(item => {
                applicationsByStatus[item._id as keyof typeof applicationsByStatus] = item.count;
            });

            const response: TrainingApplicationStatsResponse = {
                totalApplications,
                applicationsByStatus,
                recentApplications: recentApplications.map(app => ({
                    applicationId: app._id.toString(),
                    trainingId: (app.trainingId as any)._id.toString(),
                    trainingTitle: (app.trainingId as any).title,
                    corporateName: (app.corporateId as any).basicInformation.companyName,
                    applicationStatus: app.applicationStatus,
                    appliedAt: app.appliedAt.toISOString(),
                    lastStatusUpdateAt: app.lastStatusUpdateAt.toISOString(),
                    proposedFee: app.proposedFee,
                    proposedDuration: app.proposedDuration,
                    proposedSessionsPerWeek: app.proposedSessionsPerWeek,
                    proposedHoursPerSession: app.proposedHoursPerSession,
                    availableFrom: app.availableFrom.toISOString(),
                    availableTo: app.availableTo?.toISOString(),
                    trainingProposal: app.trainingProposal,
                    methodology: app.methodology,
                    materialsProvided: app.materialsProvided,
                    materialsDescription: app.materialsDescription,
                    demoSessionScheduledAt: app.demoSessionScheduledAt?.toISOString(),
                    demoSessionMode: app.demoSessionMode,
                    demoSessionLocation: app.demoSessionLocation,
                    demoSessionNotes: app.demoSessionNotes,
                    demoSessionFeedback: app.demoSessionFeedback,
                    corporateFeedback: app.corporateFeedback,
                    trainerFeedback: app.trainerFeedback,
                    corporateRating: app.corporateRating,
                    trainerRating: app.trainerRating,
                    additionalDocuments: app.additionalDocuments?.map(doc => ({
                        name: doc.name,
                        url: doc.url,
                        uploadedAt: doc.uploadedAt.toISOString()
                    })),
                    communicationHistory: app.communicationHistory?.map(comm => ({
                        type: comm.type,
                        message: comm.message,
                        sentBy: comm.sentBy,
                        sentAt: comm.sentAt.toISOString()
                    }))
                })),
                totalProposedFee: feeStats[0]?.totalFee || 0,
                averageProposedFee: feeStats[0]?.avgFee || 0
            };

            res.status(ResponseCode.SUCCESS).json({
                data: response,
                status: true,
                message: 'Training application statistics retrieved successfully'
            });
        })
        .catch((error) => {
            dbError(error, res);
        });
};

// Withdraw training application
const withdrawTrainingApplication = (
    req: Request<{ applicationId: string }>,
    res: Response<Res<{ message: string }>>
): void => {
    const trainerId = (req as any).user?._id;
    const { applicationId } = req.params;

    TrainingApplicationModel.findOneAndUpdate(
        { _id: applicationId, trainerId, isActive: true },
        {
            applicationStatus: 'withdrawn',
            lastStatusUpdateAt: new Date(),
            $push: {
                communicationHistory: {
                    type: 'status_update',
                    message: 'Training application withdrawn by trainer',
                    sentBy: 'trainer',
                    sentAt: new Date()
                }
            }
        },
        { new: true }
    )
        .then((application) => {
            if (!application) {
                res.status(ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Training application not found'
                });
                return;
            }

            res.status(ResponseCode.SUCCESS).json({
                data: { message: 'Training application withdrawn successfully' },
                status: true,
                message: 'Success'
            });
        })
        .catch((error) => {
            dbError(error, res);
        });
};

// Get available training programs for application
const getAvailableTrainings = (
    req: Request,
    res: Response<Res<any[]>>
): void => {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const search = req.query.search as string;
    const skills = req.query.skills as string;

    const query: any = { status: 'active' };

    if (search) {
        query.$or = [
            { title: { $regex: search, $options: 'i' } },
            { description: { $regex: search, $options: 'i' } }
        ];
    }

    if (skills) {
        const skillArray = skills.split(',').map(skill => skill.trim());
        query.skills = { $in: skillArray };
    }

    const skip = (page - 1) * limit;

    TrainingModel.find(query)
        .populate('postedBy', 'basicInformation.companyName')
        .populate('skills', 'skillName')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .then((trainings) => {
            TrainingModel.countDocuments(query)
                .then((totalCount) => {
                    const response = trainings.map(training => ({
                        trainingId: training._id.toString(),
                        title: training.title,
                        description: training.description,
                        trainingMode: training.trainingMode,
                        totalDurationDays: training.totalDurationDays,
                        hoursPerDay: training.hoursPerDay,
                        minimumExperience: training.minimumExperience,
                        skills: (training.skills as any[]).map(skill => skill.skillName),
                        corporateName: (training.postedBy as any).basicInformation.companyName,
                        createdAt: training.createdAt.toISOString()
                    }));

                    res.status(ResponseCode.SUCCESS).json({
                        data: response,
                        status: true,
                        message: 'Available training programs retrieved successfully'
                    });
                });
        })
        .catch((error) => {
            dbError(error, res);
        });
};

// Helper function to populate training application response
const populateTrainingApplicationResponse = async (application: any): Promise<TrainingApplicationResponse> => {
    const training = await TrainingModel.findById(application.trainingId).select('title description');
    const corporate = await CorporateModel.findById(application.corporateId).select('basicInformation.companyName');

    return {
        applicationId: application._id.toString(),
        trainingId: application.trainingId.toString(),
        trainingTitle: training?.title || '',
        corporateName: corporate?.basicInformation.companyName || '',
        applicationStatus: application.applicationStatus,
        appliedAt: application.appliedAt.toISOString(),
        lastStatusUpdateAt: application.lastStatusUpdateAt.toISOString(),
        proposedFee: application.proposedFee,
        proposedDuration: application.proposedDuration,
        proposedSessionsPerWeek: application.proposedSessionsPerWeek,
        proposedHoursPerSession: application.proposedHoursPerSession,
        availableFrom: application.availableFrom.toISOString(),
        availableTo: application.availableTo?.toISOString(),
        trainingProposal: application.trainingProposal,
        methodology: application.methodology,
        materialsProvided: application.materialsProvided,
        materialsDescription: application.materialsDescription,
        demoSessionScheduledAt: application.demoSessionScheduledAt?.toISOString(),
        demoSessionMode: application.demoSessionMode,
        demoSessionLocation: application.demoSessionLocation,
        demoSessionNotes: application.demoSessionNotes,
        demoSessionFeedback: application.demoSessionFeedback,
        corporateFeedback: application.corporateFeedback,
        trainerFeedback: application.trainerFeedback,
        corporateRating: application.corporateRating,
        trainerRating: application.trainerRating,
        additionalDocuments: application.additionalDocuments?.map((doc: any) => ({
            name: doc.name,
            url: doc.url,
            uploadedAt: doc.uploadedAt.toISOString()
        })),
        communicationHistory: application.communicationHistory?.map((comm: any) => ({
            type: comm.type,
            message: comm.message,
            sentBy: comm.sentBy,
            sentAt: comm.sentAt.toISOString()
        }))
    };
};

const TrainingApplicationController = {
    applyForTraining,
    getMyTrainingApplications,
    getTrainingApplicationStats,
    withdrawTrainingApplication,
    getAvailableTrainings
};

export default TrainingApplicationController;
*/
Object.defineProperty(exports, "__esModule", { value: true });
// Temporary placeholder to avoid compilation errors
const TrainingApplicationController = {
// TODO: Implement training application functionality
};
exports.default = TrainingApplicationController;

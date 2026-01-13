import { Request, Response } from 'express';
import mongoose from 'mongoose';
import TrainingApplicationModel from '../../Model/TrainingApplication';
import TrainerModel from '../../Model/Trainer';
import TrainingModel from '../../Model/Training';
import { Res } from '../../Lib/DataTypes/Common';
import { ResponseCode } from '../../Lib/Utils/ResponseCode';
import { dbError } from '../../Lib/Utils/ErrorHandler';
import { TrainingApplicationStatus } from '../../Model/TrainingApplication';

// Interface for training application list request
interface TrainingApplicationListRequest {
    page?: number;
    limit?: number;
    status?: TrainingApplicationStatus;
    search?: string;
    sortBy?: 'applicationDate' | 'status' | 'trainingTitle' | 'applicantName';
    sortOrder?: 'asc' | 'desc';
    trainingId?: string;
    applicantId?: string;
    dateFrom?: string;
    dateTo?: string;
}

// Interface for training application response
interface TrainingApplicationResponse {
    _id: string;
    trainingId: string;
    trainingTitle: string;
    applicantId: string;
    applicantName: string;
    applicantEmail: string;
    applicantPhone?: string;
    motivationLetter?: string;
    resume?: string;
    portfolio?: string;
    teachingExperience?: number;
    relevantExperience?: number;
    availabilityDate?: string;
    applicationDate: string;
    status: TrainingApplicationStatus;
    statusHistory: Array<{
        status: TrainingApplicationStatus;
        changedAt: string;
        changedBy: string;
        notes?: string;
        stage: string;
    }>;
    adminReview?: {
        reviewedBy: string | null;
        reviewedAt: string | null;
        status: TrainingApplicationStatus;
        notes?: string;
        feedback?: string;
    };
    corporateReview?: {
        reviewedBy: string | null;
        reviewedAt: string | null;
        status: TrainingApplicationStatus;
        notes?: string;
        feedback?: string;
        interviewDate?: string;
        interviewLocation?: string;
        interviewType?: string;
    };
    isActive: boolean;
    isArchived: boolean;
    createdAt: string;
    updatedAt: string;
}

// Interface for training application list response
interface TrainingApplicationListResponse {
    applications: TrainingApplicationResponse[];
    pagination: {
        currentPage: number;
        totalPages: number;
        totalApplications: number;
        hasNextPage: boolean;
        hasPrevPage: boolean;
        limit: number;
    };
    filters: {
        status?: TrainingApplicationStatus;
        search?: string;
        sortBy?: string;
        sortOrder?: string;
        trainingId?: string;
        applicantId?: string;
        dateFrom?: string;
        dateTo?: string;
    };
}

// Interface for training application statistics
interface TrainingApplicationStats {
    overview: {
        totalApplications: number;
        pendingApplications: number;
        approvedApplications: number;
        rejectedApplications: number;
        holdApplications: number;
        shortlistedApplications: number;
        enrolledApplications: number;
        completedApplications: number;
        droppedApplications: number;
    };
    byStatus: Array<{
        status: TrainingApplicationStatus;
        count: number;
    }>;
    byTraining: Array<{
        trainingId: string;
        trainingTitle: string;
        count: number;
    }>;
    byDate: Array<{
        date: string;
        count: number;
    }>;
    recentApplications: TrainingApplicationResponse[];
}

// Get all training applications with filters and pagination
const getAllTrainingApplications = async (
    req: Request<any, any, any, TrainingApplicationListRequest>,
    res: Response<Res<TrainingApplicationListResponse>>
): Promise<void> => {
    try {
        const page = parseInt((req.query.page as any) || '1');
        const limit = parseInt((req.query.limit as any) || '20');
        const skip = (page - 1) * limit;

        // Build filter
        const filter: any = { isActive: true };

        if (req.query.trainingId) filter.trainingId = new mongoose.Types.ObjectId(req.query.trainingId as any);
        if (req.query.applicantId) filter.applicantId = new mongoose.Types.ObjectId(req.query.applicantId as any);
        if (req.query.status) filter.status = req.query.status;

        // Date range filter
        if (req.query.dateFrom || req.query.dateTo) {
            filter.applicationDate = {};
            if (req.query.dateFrom) {
                filter.applicationDate.$gte = new Date(req.query.dateFrom as string);
            }
            if (req.query.dateTo) {
                filter.applicationDate.$lte = new Date(req.query.dateTo as string);
            }
        }

        // Sort options
        let sort: any = { applicationDate: -1 };
        if (req.query.sortBy && req.query.sortOrder) {
            const sortField = req.query.sortBy as string;
            const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;
            sort = { [sortField]: sortOrder };
        }

        const applications = await TrainingApplicationModel.find(filter)
            .populate('trainingId', 'title description startDate endDate')
            .populate('applicantId', 'name email phoneNumber')
            .sort(sort)
            .skip(skip)
            .limit(limit);

        const total = await TrainingApplicationModel.countDocuments(filter);

        // Format applications
        const formattedApplications: TrainingApplicationResponse[] = applications.map(app => {
            const training = app.trainingId as any;
            const applicant = app.applicantId as any;

            return {
                _id: app._id.toString(),
                trainingId: training?._id?.toString() || '',
                trainingTitle: training?.title || 'N/A',
                applicantId: applicant?._id?.toString() || '',
                applicantName: applicant?.name || 'N/A',
                applicantEmail: applicant?.email || 'N/A',
                applicantPhone: applicant?.phoneNumber,
                motivationLetter: app.motivationLetter,
                resume: app.resume,
                portfolio: app.portfolio,
                teachingExperience: app.teachingExperience,
                relevantExperience: app.relevantExperience,
                availabilityDate: app.availabilityDate?.toISOString(),
                applicationDate: app.applicationDate?.toISOString() || new Date().toISOString(),
                status: app.status,
                statusHistory: app.statusHistory.map((sh: any) => ({
                    status: sh.status,
                    changedAt: sh.changedAt?.toISOString() || '',
                    changedBy: sh.changedBy?.toString() || '',
                    notes: sh.notes,
                    stage: sh.stage
                })),
                adminReview: app.adminReview ? {
                    reviewedBy: app.adminReview.reviewedBy?.toString() || null,
                    reviewedAt: app.adminReview.reviewedAt?.toISOString() || null,
                    status: app.adminReview.status,
                    notes: app.adminReview.notes,
                    feedback: app.adminReview.feedback
                } : undefined,
                corporateReview: app.corporateReview ? {
                    reviewedBy: app.corporateReview.reviewedBy?.toString() || null,
                    reviewedAt: app.corporateReview.reviewedAt?.toISOString() || null,
                    status: app.corporateReview.status,
                    notes: app.corporateReview.notes,
                    feedback: app.corporateReview.feedback,
                    interviewDate: app.corporateReview.interviewDate?.toISOString(),
                    interviewLocation: app.corporateReview.interviewLocation,
                    interviewType: app.corporateReview.interviewType
                } : undefined,
                isActive: app.isActive,
                isArchived: app.isArchived,
                createdAt: app.createdAt?.toISOString() || new Date().toISOString(),
                updatedAt: app.updatedAt?.toISOString() || new Date().toISOString()
            };
        });

        const totalPages = Math.ceil(total / limit);

        res.status(ResponseCode.SUCCESS).json({
            status: true,
            message: 'Training applications retrieved successfully',
            data: {
                applications: formattedApplications,
                pagination: {
                    currentPage: page,
                    totalPages,
                    totalApplications: total,
                    hasNextPage: page < totalPages,
                    hasPrevPage: page > 1,
                    limit
                },
                filters: {
                    status: req.query.status,
                    search: req.query.search,
                    sortBy: req.query.sortBy,
                    sortOrder: req.query.sortOrder,
                    trainingId: req.query.trainingId,
                    applicantId: req.query.applicantId,
                    dateFrom: req.query.dateFrom,
                    dateTo: req.query.dateTo
                }
            }
        });
    } catch (error) {
        console.error('Error in getAllTrainingApplications:', error);
        dbError(error, res);
    }
};

// Get training applications by specific training
const getApplicationsByTraining = async (
    req: Request,
    res: Response<Res<TrainingApplicationListResponse>>
): Promise<void> => {
    try {
        const { trainingId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(trainingId)) {
            res.status(ResponseCode.BAD_REQUEST).json({
                status: false,
                message: 'Invalid training ID'
            });
            return;
        }

        const page = parseInt((req.query.page as any) || '1');
        const limit = parseInt((req.query.limit as any) || '20');
        const skip = (page - 1) * limit;

        const filter: any = {
            trainingId: new mongoose.Types.ObjectId(trainingId),
            isActive: true
        };

        if (req.query.status) filter.status = req.query.status;

        const applications = await TrainingApplicationModel.find(filter)
            .populate('trainingId', 'title description')
            .populate('applicantId', 'name email phoneNumber')
            .sort({ applicationDate: -1 })
            .skip(skip)
            .limit(limit);

        const total = await TrainingApplicationModel.countDocuments(filter);

        // Format applications (same as above)
        const formattedApplications: TrainingApplicationResponse[] = applications.map(app => {
            const training = app.trainingId as any;
            const applicant = app.applicantId as any;

            return {
                _id: app._id.toString(),
                trainingId: training?._id?.toString() || '',
                trainingTitle: training?.title || 'N/A',
                applicantId: applicant?._id?.toString() || '',
                applicantName: applicant?.name || 'N/A',
                applicantEmail: applicant?.email || 'N/A',
                applicantPhone: applicant?.phoneNumber,
                motivationLetter: app.motivationLetter,
                resume: app.resume,
                portfolio: app.portfolio,
                teachingExperience: app.teachingExperience,
                relevantExperience: app.relevantExperience,
                availabilityDate: app.availabilityDate?.toISOString(),
                applicationDate: app.applicationDate?.toISOString() || new Date().toISOString(),
                status: app.status,
                statusHistory: app.statusHistory.map((sh: any) => ({
                    status: sh.status,
                    changedAt: sh.changedAt?.toISOString() || '',
                    changedBy: sh.changedBy?.toString() || '',
                    notes: sh.notes,
                    stage: sh.stage
                })),
                adminReview: app.adminReview ? {
                    reviewedBy: app.adminReview.reviewedBy?.toString() || null,
                    reviewedAt: app.adminReview.reviewedAt?.toISOString() || null,
                    status: app.adminReview.status,
                    notes: app.adminReview.notes,
                    feedback: app.adminReview.feedback
                } : undefined,
                corporateReview: app.corporateReview ? {
                    reviewedBy: app.corporateReview.reviewedBy?.toString() || null,
                    reviewedAt: app.corporateReview.reviewedAt?.toISOString() || null,
                    status: app.corporateReview.status,
                    notes: app.corporateReview.notes,
                    feedback: app.corporateReview.feedback,
                    interviewDate: app.corporateReview.interviewDate?.toISOString(),
                    interviewLocation: app.corporateReview.interviewLocation,
                    interviewType: app.corporateReview.interviewType
                } : undefined,
                isActive: app.isActive,
                isArchived: app.isArchived,
                createdAt: app.createdAt?.toISOString() || new Date().toISOString(),
                updatedAt: app.updatedAt?.toISOString() || new Date().toISOString()
            };
        });

        const totalPages = Math.ceil(total / limit);

        res.status(ResponseCode.SUCCESS).json({
            status: true,
            message: 'Training applications retrieved successfully',
            data: {
                applications: formattedApplications,
                pagination: {
                    currentPage: page,
                    totalPages,
                    totalApplications: total,
                    hasNextPage: page < totalPages,
                    hasPrevPage: page > 1,
                    limit
                },
                filters: {
                    trainingId,
                    status: req.query.status as any
                }
            }
        });
    } catch (error) {
        console.error('Error in getApplicationsByTraining:', error);
        dbError(error, res);
    }
};

// Get training application statistics
const getTrainingApplicationStats = async (
    req: Request,
    res: Response<Res<TrainingApplicationStats>>
): Promise<void> => {
    try {
        // Get overview stats
        const totalApplications = await TrainingApplicationModel.countDocuments({ isActive: true });
        const pendingApplications = await TrainingApplicationModel.countDocuments({ status: TrainingApplicationStatus.PENDING, isActive: true });
        const approvedApplications = await TrainingApplicationModel.countDocuments({ status: TrainingApplicationStatus.APPROVED, isActive: true });
        const rejectedApplications = await TrainingApplicationModel.countDocuments({ status: TrainingApplicationStatus.REJECTED, isActive: true });
        const holdApplications = await TrainingApplicationModel.countDocuments({ status: TrainingApplicationStatus.HOLD, isActive: true });
        const shortlistedApplications = await TrainingApplicationModel.countDocuments({ status: TrainingApplicationStatus.SHORTLISTED, isActive: true });
        const enrolledApplications = await TrainingApplicationModel.countDocuments({ status: TrainingApplicationStatus.ENROLLED, isActive: true });
        const completedApplications = await TrainingApplicationModel.countDocuments({ status: TrainingApplicationStatus.COMPLETED, isActive: true });
        const droppedApplications = await TrainingApplicationModel.countDocuments({ status: TrainingApplicationStatus.DROPPED, isActive: true });

        // Get status breakdown
        const byStatus = await TrainingApplicationModel.aggregate([
            { $match: { isActive: true } },
            { $group: { _id: '$status', count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ]);

        // Get training breakdown
        const byTraining = await TrainingApplicationModel.aggregate([
            { $match: { isActive: true } },
            { $group: { _id: '$trainingId', count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $limit: 10 },
            {
                $lookup: {
                    from: 'trainings',
                    localField: '_id',
                    foreignField: '_id',
                    as: 'training'
                }
            },
            { $unwind: '$training' }
        ]);

        // Get date breakdown (last 30 days)
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const byDate = await TrainingApplicationModel.aggregate([
            { $match: { applicationDate: { $gte: thirtyDaysAgo }, isActive: true } },
            {
                $group: {
                    _id: { $dateToString: { format: '%Y-%m-%d', date: '$applicationDate' } },
                    count: { $sum: 1 }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        // Get recent applications
        const recentApplications = await TrainingApplicationModel.find({ isActive: true })
            .populate('trainingId', 'title')
            .populate('applicantId', 'name email')
            .sort({ applicationDate: -1 })
            .limit(10);

        const formattedRecentApplications: TrainingApplicationResponse[] = recentApplications.map(app => {
            const training = app.trainingId as any;
            const applicant = app.applicantId as any;

            return {
                _id: app._id.toString(),
                trainingId: training?._id?.toString() || '',
                trainingTitle: training?.title || 'N/A',
                applicantId: applicant?._id?.toString() || '',
                applicantName: applicant?.name || 'N/A',
                applicantEmail: applicant?.email || 'N/A',
                applicantPhone: applicant?.phoneNumber,
                motivationLetter: app.motivationLetter,
                resume: app.resume,
                portfolio: app.portfolio,
                teachingExperience: app.teachingExperience,
                relevantExperience: app.relevantExperience,
                availabilityDate: app.availabilityDate?.toISOString(),
                applicationDate: app.applicationDate?.toISOString() || new Date().toISOString(),
                status: app.status,
                statusHistory: app.statusHistory.map((sh: any) => ({
                    status: sh.status,
                    changedAt: sh.changedAt?.toISOString() || '',
                    changedBy: sh.changedBy?.toString() || '',
                    notes: sh.notes,
                    stage: sh.stage
                })),
                adminReview: app.adminReview ? {
                    reviewedBy: app.adminReview.reviewedBy?.toString() || null,
                    reviewedAt: app.adminReview.reviewedAt?.toISOString() || null,
                    status: app.adminReview.status,
                    notes: app.adminReview.notes,
                    feedback: app.adminReview.feedback
                } : undefined,
                isActive: app.isActive,
                isArchived: app.isArchived,
                createdAt: app.createdAt?.toISOString() || new Date().toISOString(),
                updatedAt: app.updatedAt?.toISOString() || new Date().toISOString()
            };
        });

        const stats: TrainingApplicationStats = {
            overview: {
                totalApplications,
                pendingApplications,
                approvedApplications,
                rejectedApplications,
                holdApplications,
                shortlistedApplications,
                enrolledApplications,
                completedApplications,
                droppedApplications
            },
            byStatus: byStatus.map(item => ({
                status: item._id,
                count: item.count
            })),
            byTraining: byTraining.map(item => ({
                trainingId: item._id.toString(),
                trainingTitle: item.training.title,
                count: item.count
            })),
            byDate: byDate.map(item => ({
                date: item._id,
                count: item.count
            })),
            recentApplications: formattedRecentApplications
        };

        res.status(ResponseCode.SUCCESS).json({
            status: true,
            data: stats,
            message: 'Training application statistics retrieved successfully'
        });
    } catch (error) {
        console.error('Error in getTrainingApplicationStats:', error);
        dbError(error, res);
    }
};

// Update training application status
const updateTrainingApplicationStatus = async (
    req: Request,
    res: Response<Res<any>>
): Promise<void> => {
    try {
        const { applicationId } = req.params;
        const { status, notes, feedback, stage } = req.body;
        const adminId = req.User?._id;

        if (!mongoose.Types.ObjectId.isValid(applicationId)) {
            res.status(ResponseCode.BAD_REQUEST).json({
                status: false,
                message: 'Invalid application ID'
            });
            return;
        }

        if (!adminId) {
            res.status(ResponseCode.AUTH_ERROR).json({
                status: false,
                message: 'Admin not authenticated'
            });
            return;
        }

        // Validate status
        const validStatuses = [
            TrainingApplicationStatus.APPROVED,
            TrainingApplicationStatus.REJECTED,
            TrainingApplicationStatus.HOLD,
            TrainingApplicationStatus.SHORTLISTED,
            TrainingApplicationStatus.ENROLLED
        ];

        if (!validStatuses.includes(status)) {
            res.status(ResponseCode.BAD_REQUEST).json({
                status: false,
                message: 'Invalid status. Must be one of: approved, rejected, hold, shortlisted, enrolled'
            });
            return;
        }

        // Find the application
        const application = await TrainingApplicationModel.findById(applicationId);
        if (!application) {
            res.status(ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Training application not found'
            });
            return;
        }

        // Update status history
        const statusUpdate = {
            status: status,
            changedAt: new Date(),
            changedBy: new mongoose.Types.ObjectId(adminId),
            notes: notes || '',
            stage: stage || 'admin_review'
        };

        application.statusHistory.push(statusUpdate);
        application.status = status;

        // Update admin review
        if (stage === 'admin_review') {
            application.adminReview = {
                reviewedBy: new mongoose.Types.ObjectId(adminId),
                reviewedAt: new Date(),
                status: status,
                notes: notes || '',
                feedback: feedback || ''
            };
        }

        await application.save();

        // Populate for response
        await application.populate('trainingId', 'title description');
        await application.populate('applicantId', 'name email phoneNumber');

        const training = application.trainingId as any;
        const applicant = application.applicantId as any;

        const formattedApplication: TrainingApplicationResponse = {
            _id: application._id.toString(),
            trainingId: training?._id?.toString() || '',
            trainingTitle: training?.title || 'N/A',
            applicantId: applicant?._id?.toString() || '',
            applicantName: applicant?.name || 'N/A',
            applicantEmail: applicant?.email || 'N/A',
            applicantPhone: applicant?.phoneNumber,
            motivationLetter: application.motivationLetter,
            resume: application.resume,
            portfolio: application.portfolio,
            teachingExperience: application.teachingExperience,
            relevantExperience: application.relevantExperience,
            availabilityDate: application.availabilityDate?.toISOString(),
            applicationDate: application.applicationDate?.toISOString() || new Date().toISOString(),
            status: application.status,
            statusHistory: application.statusHistory.map((sh: any) => ({
                status: sh.status,
                changedAt: sh.changedAt?.toISOString() || '',
                changedBy: sh.changedBy?.toString() || '',
                notes: sh.notes,
                stage: sh.stage
            })),
            adminReview: application.adminReview ? {
                reviewedBy: application.adminReview.reviewedBy?.toString() || null,
                reviewedAt: application.adminReview.reviewedAt?.toISOString() || null,
                status: application.adminReview.status,
                notes: application.adminReview.notes,
                feedback: application.adminReview.feedback
            } : undefined,
            isActive: application.isActive,
            isArchived: application.isArchived,
            createdAt: application.createdAt?.toISOString() || new Date().toISOString(),
            updatedAt: application.updatedAt?.toISOString() || new Date().toISOString()
        };

        res.status(ResponseCode.SUCCESS).json({
            status: true,
            message: 'Training application status updated successfully',
            data: {
                application: formattedApplication
            }
        });
    } catch (error) {
        console.error('Error in updateTrainingApplicationStatus:', error);
        dbError(error, res);
    }
};

// Bulk update training application statuses
const bulkUpdateTrainingApplicationStatus = async (
    req: Request,
    res: Response<Res<any>>
): Promise<void> => {
    try {
        const { applicationIds, status, notes, feedback, stage } = req.body;
        const adminId = req.User?._id;

        if (!adminId) {
            res.status(ResponseCode.AUTH_ERROR).json({
                status: false,
                message: 'Admin not authenticated'
            });
            return;
        }

        if (!applicationIds || !Array.isArray(applicationIds) || applicationIds.length === 0) {
            res.status(ResponseCode.BAD_REQUEST).json({
                status: false,
                message: 'Application IDs array is required'
            });
            return;
        }

        // Validate status
        const validStatuses = [
            TrainingApplicationStatus.APPROVED,
            TrainingApplicationStatus.REJECTED,
            TrainingApplicationStatus.HOLD,
            TrainingApplicationStatus.SHORTLISTED,
            TrainingApplicationStatus.ENROLLED
        ];

        if (!validStatuses.includes(status)) {
            res.status(ResponseCode.BAD_REQUEST).json({
                status: false,
                message: 'Invalid status. Must be one of: approved, rejected, hold, shortlisted, enrolled'
            });
            return;
        }

        const statusUpdate = {
            status: status,
            changedAt: new Date(),
            changedBy: new mongoose.Types.ObjectId(adminId),
            notes: notes || '',
            stage: stage || 'admin_review'
        };

        const updates = [];
        for (const appId of applicationIds) {
            if (mongoose.Types.ObjectId.isValid(appId)) {
                const application = await TrainingApplicationModel.findById(appId);
                if (application) {
                    application.statusHistory.push(statusUpdate);
                    application.status = status;

                    if (stage === 'admin_review') {
                        application.adminReview = {
                            reviewedBy: new mongoose.Types.ObjectId(adminId),
                            reviewedAt: new Date(),
                            status: status,
                            notes: notes || '',
                            feedback: feedback || ''
                        };
                    }

                    await application.save();
                    updates.push(application._id);
                }
            }
        }

        res.status(ResponseCode.SUCCESS).json({
            status: true,
            message: `${updates.length} training application(s) updated successfully`,
            data: {
                updatedCount: updates.length,
                updatedApplicationIds: updates.map(id => id.toString())
            }
        });
    } catch (error) {
        console.error('Error in bulkUpdateTrainingApplicationStatus:', error);
        dbError(error, res);
    }
};

export default {
    getAllTrainingApplications,
    getApplicationsByTraining,
    getTrainingApplicationStats,
    updateTrainingApplicationStatus,
    bulkUpdateTrainingApplicationStatus
};


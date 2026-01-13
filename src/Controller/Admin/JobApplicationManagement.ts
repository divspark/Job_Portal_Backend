import { Request, Response } from 'express';
import mongoose from 'mongoose';
import JobApplicationModel from '../../Model/JobApplication';
import JobSeekerModel from '../../Model/JobSeeker';
import JobModel from '../../Model/Job';
import { Res } from '../../Lib/DataTypes/Common';
import { ResponseCode } from '../../Lib/Utils/ResponseCode';
import { dbError } from '../../Lib/Utils/ErrorHandler';
import { JobApplicationStatus } from '../../Model/JobApplication';

// Interface for job application list request
interface JobApplicationListRequest {
    page?: number;
    limit?: number;
    status?: JobApplicationStatus;
    search?: string;
    sortBy?: 'applicationDate' | 'status' | 'jobTitle' | 'applicantName';
    sortOrder?: 'asc' | 'desc';
    jobId?: string;
    applicantId?: string;
    appliedBy?: string;
    dateFrom?: string;
    dateTo?: string;
}

// Interface for job application response
interface JobApplicationResponse {
    _id: string;
    jobId: string;
    jobTitle: string;
    companyName: string;
    applicantId: string;
    applicantName: string;
    applicantEmail: string;
    applicantPhone?: string;
    applicantSkills?: string[];
    applicantExperience?: number;
    coverLetter?: string;
    resume?: string;
    portfolio?: string;
    expectedSalary?: number;
    salaryCurrency?: string;
    availabilityDate?: string;
    noticePeriod?: number;
    source: string;
    appliedBy?: string;
    appliedByName?: string;
    applicationDate: string;
    status: JobApplicationStatus;
    statusNotes?: string | null;
    statusFeedback?: string | null;
    statusByCorporate?: JobApplicationStatus | null;
    statusByCorporateNotes?: string | null;
    statusByCorporateFeedback?: string | null;
    statusHistory: Array<{
        status: JobApplicationStatus;
        changedAt: string;
        changedBy: string;
        notes?: string;
        stage: string;
    }>;
    adminReview?: {
        reviewedBy: string | null;
        reviewedAt: string | null;
        status: JobApplicationStatus;
        notes?: string;
        feedback?: string;
    };
    corporateReview?: {
        reviewedBy: string | null;
        reviewedAt: string | null;
        status: JobApplicationStatus;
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

// Interface for job application list response
interface JobApplicationListResponse {
    applications: JobApplicationResponse[];
    pagination: {
        currentPage: number;
        totalPages: number;
        totalApplications: number;
        hasNextPage: boolean;
        hasPrevPage: boolean;
        limit: number;
    };
    filters: {
        status?: JobApplicationStatus;
        search?: string;
        sortBy?: string;
        sortOrder?: string;
        jobId?: string;
        applicantId?: string;
        appliedBy?: string;
        dateFrom?: string;
        dateTo?: string;
    };
}

// Interface for job application statistics
interface JobApplicationStats {
    overview: {
        totalApplications: number;
        pendingApplications: number;
        approvedApplications: number;
        rejectedApplications: number;
        holdApplications: number;
        shortlistedApplications: number;
        interviewScheduledApplications: number;
        interviewCompletedApplications: number;
        offeredApplications: number;
        acceptedApplications: number;
        declinedApplications: number;
    };
    bySource: Array<{
        source: string;
        count: number;
    }>;
    byStatus: Array<{
        status: JobApplicationStatus;
        count: number;
    }>;
    byJob: Array<{
        jobId: string;
        jobTitle: string;
        companyName: string;
        count: number;
    }>;
    byDate: Array<{
        date: string;
        count: number;
    }>;
    recentApplications: JobApplicationResponse[];
}

// Get all job applications with filters and pagination
const getAllJobApplications = async (
    req: Request<any, any, any, JobApplicationListRequest>,
    res: Response<Res<JobApplicationListResponse>>
): Promise<void> => {
    try {
        const page = parseInt((req.query.page as any) || '1');
        const limit = parseInt((req.query.limit as any) || '20');
        const skip = (page - 1) * limit;

        // Build filter
        const filter: any = { isActive: true };

        // Status filter
        if (req.query.status) {
            filter.status = req.query.status;
        }

        // Job ID filter
        if (req.query.jobId) {
            filter.jobId = new mongoose.Types.ObjectId(req.query.jobId);
        }

        // Applicant ID filter
        if (req.query.applicantId) {
            filter.applicantId = new mongoose.Types.ObjectId(req.query.applicantId);
        }

        // Applied by filter
        if (req.query.appliedBy) {
            filter.appliedBy = new mongoose.Types.ObjectId(req.query.appliedBy);
        }

        // Date range filter
        if (req.query.dateFrom || req.query.dateTo) {
            filter.applicationDate = {};
            if (req.query.dateFrom) {
                filter.applicationDate.$gte = new Date(req.query.dateFrom);
            }
            if (req.query.dateTo) {
                filter.applicationDate.$lte = new Date(req.query.dateTo);
            }
        }

        // Search functionality
        if (req.query.search) {
            const searchRegex = { $regex: req.query.search, $options: 'i' };
            filter.$or = [
                { coverLetter: searchRegex },
                { resume: searchRegex },
                { portfolio: searchRegex }
            ];
        }

        // Sort functionality
        let sort: any = { applicationDate: -1 };
        if (req.query.sortBy && req.query.sortOrder) {
            const sortField = req.query.sortBy as string;
            const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;
            sort = { [sortField]: sortOrder };
        }

        // Execute query with population
        const applications = await JobApplicationModel.find(filter)
            .populate({
                path: 'jobId',
                select: 'jobTitle',
                populate: {
                    path: 'postedBy',
                    select: 'basicInformation.companyName'
                }
            })
            .populate('applicantId', 'name email phone skills totalExperience')
            .populate({
                path: 'appliedBy',
                select: 'user lastOrganization',
                populate: {
                    path: 'user',
                    select: 'firstName lastName email profileImage'
                }
            })
            .sort(sort)
            .skip(skip)
            .limit(limit);

        // Get total count
        const total = await JobApplicationModel.countDocuments(filter);

        // Format response
        const formattedApplications: JobApplicationResponse[] = applications.map(app => ({
            _id: app._id.toString(),
            jobId: app.jobId.toString(),
            jobTitle: (app.jobId as any)?.jobTitle || 'N/A',
            companyName: (app.jobId as any)?.postedBy?.basicInformation?.companyName || 'N/A',
            applicantId: app.applicantId.toString(),
            applicantName: (app.applicantId as any)?.name || 'N/A',
            applicantEmail: (app.applicantId as any)?.email || 'N/A',
            applicantPhone: (app.applicantId as any)?.phone?.number,
            applicantSkills: (app.applicantId as any)?.skills || [],
            applicantExperience: (app.applicantId as any)?.totalExperience || 0,
            coverLetter: app.coverLetter,
            resume: app.resume,
            portfolio: app.portfolio,
            expectedSalary: app.expectedSalary,
            salaryCurrency: app.salaryCurrency,
            availabilityDate: app.availabilityDate?.toISOString(),
            noticePeriod: app.noticePeriod,
            source: app.source,
            appliedBy: app.appliedBy?.toString(),
            appliedByName: (app.appliedBy as any)?.name,
            applicationDate: app.applicationDate.toISOString(),
            status: app.status,
            statusNotes: app.adminReview?.notes || null,
            statusFeedback: app.adminReview?.feedback || null,
            statusByCorporate: app.corporateReview?.status || null,
            statusByCorporateNotes: app.corporateReview?.notes || null,
            statusByCorporateFeedback: app.corporateReview?.feedback || null,
            statusHistory: app.statusHistory.map(history => ({
                status: history.status,
                changedAt: history.changedAt.toISOString(),
                changedBy: history.changedBy.toString(),
                notes: history.notes,
                stage: history.stage
            })),
            adminReview: app.adminReview ? {
                reviewedBy: app.adminReview.reviewedBy ? app.adminReview.reviewedBy.toString() : null,
                reviewedAt: app.adminReview.reviewedAt ? app.adminReview.reviewedAt.toISOString() : null,
                status: app.adminReview.status,
                notes: app.adminReview.notes,
                feedback: app.adminReview.feedback
            } : undefined,
            corporateReview: app.corporateReview ? {
                reviewedBy: app.corporateReview.reviewedBy ? app.corporateReview.reviewedBy.toString() : null,
                reviewedAt: app.corporateReview.reviewedAt ? app.corporateReview.reviewedAt.toISOString() : null,
                status: app.corporateReview.status,
                notes: app.corporateReview.notes,
                feedback: app.corporateReview.feedback,
                interviewDate: app.corporateReview.interviewDate?.toISOString(),
                interviewLocation: app.corporateReview.interviewLocation,
                interviewType: app.corporateReview.interviewType
            } : undefined,
            isActive: app.isActive,
            isArchived: app.isArchived,
            createdAt: app.createdAt.toISOString(),
            updatedAt: app.updatedAt.toISOString()
        }));

        res.status(ResponseCode.SUCCESS).json({
            status: true,
            data: {
                applications: formattedApplications,
                pagination: {
                    currentPage: page,
                    totalPages: Math.ceil(total / limit),
                    totalApplications: total,
                    hasNextPage: page < Math.ceil(total / limit),
                    hasPrevPage: page > 1,
                    limit: limit
                },
                filters: {
                    status: req.query.status as JobApplicationStatus,
                    search: req.query.search as string,
                    sortBy: req.query.sortBy as string,
                    sortOrder: req.query.sortOrder as string,
                    jobId: req.query.jobId as string,
                    applicantId: req.query.applicantId as string,
                    appliedBy: req.query.appliedBy as string,
                    dateFrom: req.query.dateFrom as string,
                    dateTo: req.query.dateTo as string
                }
            },
            message: 'Job applications retrieved successfully'
        });
    } catch (error) {
        console.error('Error in getAllJobApplications:', error);
        dbError(error, res);
    }
};

// Get job applications by specific job
const getApplicationsByJob = async (
    req: Request,
    res: Response<Res<JobApplicationListResponse>>
): Promise<void> => {
    try {
        const { jobId } = req.params;
        const page = parseInt((req.query.page as any) || '1');
        const limit = parseInt((req.query.limit as any) || '20');
        const skip = (page - 1) * limit;

        if (!mongoose.Types.ObjectId.isValid(jobId)) {
            res.status(ResponseCode.BAD_REQUEST).json({
                status: false,
                message: 'Invalid job ID'
            });
            return;
        }

        // Build filter
        const filter: any = {
            jobId: new mongoose.Types.ObjectId(jobId),
            isActive: true
        };

        // Status filter
        if (req.query.status) {
            filter.status = req.query.status;
        }

        // Search functionality
        if (req.query.search) {
            const searchRegex = { $regex: req.query.search, $options: 'i' };
            filter.$or = [
                { coverLetter: searchRegex },
                { resume: searchRegex },
                { portfolio: searchRegex }
            ];
        }

        // Sort functionality
        let sort: any = { applicationDate: -1 };
        if (req.query.sortBy && req.query.sortOrder) {
            const sortField = req.query.sortBy as string;
            const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;
            sort = { [sortField]: sortOrder };
        }

        // Execute query
        const applications = await JobApplicationModel.find(filter)
            .populate({
                path: 'jobId',
                select: 'jobTitle',
                populate: {
                    path: 'postedBy',
                    select: 'basicInformation.companyName'
                }
            })
            .populate('applicantId')
            .populate({
                path: 'appliedBy',
                populate: {
                    path: 'user',
                    select: 'firstName lastName email profileImage'
                }
            })
            .sort(sort)
            .skip(skip)
            .limit(limit);

        // Get total count
        const total = await JobApplicationModel.countDocuments(filter);

        // Format response with complete candidate information
        const formattedApplications: JobApplicationResponse[] = applications.map(app => {
            const candidate = app.applicantId as any;
            const recruiter = app.appliedBy as any;
            const recruiterUser = recruiter?.user;
            
            return {
                _id: app._id.toString(),
                jobId: app.jobId.toString(),
                jobTitle: (app.jobId as any)?.jobTitle || 'N/A',
                companyName: (app.jobId as any)?.postedBy?.basicInformation?.companyName || 'N/A',
                
                // Complete Candidate Information
                applicantId: app.applicantId.toString(),
                applicantName: candidate?.name || 'N/A',
                applicantImage: candidate?.profilePicture || '',
                applicantEmail: candidate?.email || 'N/A',
                applicantPhone: candidate?.phone || null,
                applicantDesignation: candidate?.roleLookingFor || candidate?.currentIndustry || 'N/A',
                applicantRole: candidate?.roleLookingFor || 'N/A',
                applicantSkills: candidate?.skills || [],
                applicantExperience: candidate?.totalExperience || 0,
                expectedCTC: candidate?.expectedCtc || candidate?.expectedSalary || app.expectedSalary || 0,
                
                // Application Details
                coverLetter: app.coverLetter,
                resume: app.resume || candidate?.resume,
                portfolio: app.portfolio,
                expectedSalary: app.expectedSalary,
                salaryCurrency: app.salaryCurrency,
                availabilityDate: app.availabilityDate?.toISOString(),
                noticePeriod: app.noticePeriod || candidate?.noticePeriod,
                source: app.source,
                statusNotes: app.adminReview?.notes || null,
                statusFeedback: app.adminReview?.feedback || null,
                statusByCorporate: app.corporateReview?.status || null,
                statusByCorporateNotes: app.corporateReview?.notes || null,
                statusByCorporateFeedback: app.corporateReview?.feedback || null,
                
                // Created By Info (Recruiter/Referrer)
                appliedBy: app.appliedBy?.toString(),
                appliedByName: recruiterUser ? `${recruiterUser.firstName} ${recruiterUser.lastName}` : 'Self Applied',
                appliedByRole: recruiter ? 'Recruiter' : 'Self',
                createdByRole: recruiter ? 'Recruiter' : 'Self Applied',
                createdByRoleName: recruiter ? 'Recruiter' : 'Self Applied',
                recruiterInfo: recruiter ? {
                    _id: recruiter._id.toString(),
                    name: recruiterUser ? `${recruiterUser.firstName} ${recruiterUser.lastName}` : 'N/A',
                    email: recruiterUser?.email || '',
                    company: recruiter.lastOrganization?.name || 'N/A'
                } : null,
                
                applicationDate: app.applicationDate.toISOString(),
                status: app.status,
                statusHistory: app.statusHistory.map(history => ({
                    status: history.status,
                    changedAt: history.changedAt.toISOString(),
                    changedBy: history.changedBy.toString(),
                    notes: history.notes,
                    stage: history.stage
                })),
                adminReview: app.adminReview ? {
                    reviewedBy: app.adminReview.reviewedBy ? app.adminReview.reviewedBy.toString() : null,
                    reviewedAt: app.adminReview.reviewedAt ? app.adminReview.reviewedAt.toISOString() : null,
                    status: app.adminReview.status,
                    notes: app.adminReview.notes,
                    feedback: app.adminReview.feedback
                } : undefined,
                corporateReview: app.corporateReview ? {
                    reviewedBy: app.corporateReview.reviewedBy ? app.corporateReview.reviewedBy.toString() : null,
                    reviewedAt: app.corporateReview.reviewedAt ? app.corporateReview.reviewedAt.toISOString() : null,
                    status: app.corporateReview.status,
                    notes: app.corporateReview.notes,
                    feedback: app.corporateReview.feedback,
                    interviewDate: app.corporateReview.interviewDate?.toISOString(),
                    interviewLocation: app.corporateReview.interviewLocation,
                    interviewType: app.corporateReview.interviewType
                } : undefined,
                isActive: app.isActive,
                isArchived: app.isArchived,
                createdAt: app.createdAt.toISOString(),
                updatedAt: app.updatedAt.toISOString()
            };
        });

        res.status(ResponseCode.SUCCESS).json({
            status: true,
            data: {
                applications: formattedApplications,
                pagination: {
                    currentPage: page,
                    totalPages: Math.ceil(total / limit),
                    totalApplications: total,
                    hasNextPage: page < Math.ceil(total / limit),
                    hasPrevPage: page > 1,
                    limit: limit
                },
                filters: {
                    status: req.query.status as JobApplicationStatus,
                    search: req.query.search as string,
                    sortBy: req.query.sortBy as string,
                    sortOrder: req.query.sortOrder as string,
                    jobId: jobId
                }
            },
            message: `Applications for job retrieved successfully`
        });
    } catch (error) {
        console.error('Error in getApplicationsByJob:', error);
        dbError(error, res);
    }
};

// Get job application statistics
const getJobApplicationStats = async (
    req: Request,
    res: Response<Res<JobApplicationStats>>
): Promise<void> => {
    try {
        // Get overview statistics
        const overviewStats = await JobApplicationModel.aggregate([
            { $match: { isActive: true } },
            {
                $group: {
                    _id: null,
                    totalApplications: { $sum: 1 },
                    pendingApplications: {
                        $sum: { $cond: [{ $eq: ['$status', JobApplicationStatus.PENDING] }, 1, 0] }
                    },
                    approvedApplications: {
                        $sum: { $cond: [{ $eq: ['$status', JobApplicationStatus.APPROVED] }, 1, 0] }
                    },
                    rejectedApplications: {
                        $sum: { $cond: [{ $eq: ['$status', JobApplicationStatus.REJECTED] }, 1, 0] }
                    },
                    holdApplications: {
                        $sum: { $cond: [{ $eq: ['$status', JobApplicationStatus.HOLD] }, 1, 0] }
                    },
                    shortlistedApplications: {
                        $sum: { $cond: [{ $eq: ['$status', JobApplicationStatus.SHORTLISTED] }, 1, 0] }
                    },
                    interviewScheduledApplications: {
                        $sum: { $cond: [{ $eq: ['$status', JobApplicationStatus.INTERVIEW_SCHEDULED] }, 1, 0] }
                    },
                    interviewCompletedApplications: {
                        $sum: { $cond: [{ $eq: ['$status', JobApplicationStatus.INTERVIEW_COMPLETED] }, 1, 0] }
                    },
                    offeredApplications: {
                        $sum: { $cond: [{ $eq: ['$status', JobApplicationStatus.OFFERED] }, 1, 0] }
                    },
                    acceptedApplications: {
                        $sum: { $cond: [{ $eq: ['$status', JobApplicationStatus.ACCEPTED] }, 1, 0] }
                    },
                    declinedApplications: {
                        $sum: { $cond: [{ $eq: ['$status', JobApplicationStatus.DECLINED] }, 1, 0] }
                    }
                }
            }
        ]);

        // Get applications by source
        const bySource = await JobApplicationModel.aggregate([
            { $match: { isActive: true } },
            {
                $group: {
                    _id: '$source',
                    count: { $sum: 1 }
                }
            },
            { $sort: { count: -1 } }
        ]);

        // Get applications by status
        const byStatus = await JobApplicationModel.aggregate([
            { $match: { isActive: true } },
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 }
                }
            },
            { $sort: { count: -1 } }
        ]);

        // Get applications by job
        const byJob = await JobApplicationModel.aggregate([
            { $match: { isActive: true } },
            {
                $lookup: {
                    from: 'jobs',
                    localField: 'jobId',
                    foreignField: '_id',
                    as: 'job'
                }
            },
            { $unwind: '$job' },
            {
                $lookup: {
                    from: 'corporates',
                    localField: 'job.postedBy',
                    foreignField: '_id',
                    as: 'company'
                }
            },
            { $unwind: '$company' },
            {
                $group: {
                    _id: '$jobId',
                    jobTitle: { $first: '$job.jobTitle' },
                    companyName: { $first: '$company.basicInformation.companyName' },
                    count: { $sum: 1 }
                }
            },
            { $sort: { count: -1 } },
            { $limit: 10 }
        ]);

        // Get applications by date (last 30 days)
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const byDate = await JobApplicationModel.aggregate([
            {
                $match: {
                    isActive: true,
                    applicationDate: { $gte: thirtyDaysAgo }
                }
            },
            {
                $group: {
                    _id: {
                        $dateToString: {
                            format: '%Y-%m-%d',
                            date: '$applicationDate'
                        }
                    },
                    count: { $sum: 1 }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        // Get recent applications
        const recentApplications = await JobApplicationModel.find({ isActive: true })
            .populate({
                path: 'jobId',
                select: 'jobTitle',
                populate: {
                    path: 'postedBy',
                    select: 'basicInformation.companyName'
                }
            })
            .populate('applicantId', 'name email')
            .populate({
                path: 'appliedBy',
                select: 'user lastOrganization',
                populate: {
                    path: 'user',
                    select: 'firstName lastName email profileImage'
                }
            })
            .sort({ applicationDate: -1 })
            .limit(5);

        // Format recent applications
        const formattedRecentApplications: JobApplicationResponse[] = recentApplications.map(app => ({
            _id: app._id.toString(),
            jobId: app.jobId.toString(),
            jobTitle: (app.jobId as any)?.jobTitle || 'N/A',
            companyName: (app.jobId as any)?.postedBy?.basicInformation?.companyName || 'N/A',
            applicantId: app.applicantId.toString(),
            applicantName: (app.applicantId as any)?.name || 'N/A',
            applicantEmail: (app.applicantId as any)?.email || 'N/A',
            applicantPhone: (app.applicantId as any)?.phone?.number,
            applicantSkills: (app.applicantId as any)?.skills || [],
            applicantExperience: (app.applicantId as any)?.totalExperience || 0,
            coverLetter: app.coverLetter,
            resume: app.resume,
            portfolio: app.portfolio,
            expectedSalary: app.expectedSalary,
            salaryCurrency: app.salaryCurrency,
            availabilityDate: app.availabilityDate?.toISOString(),
            noticePeriod: app.noticePeriod,
            source: app.source,
            appliedBy: app.appliedBy?.toString(),
            appliedByName: (app.appliedBy as any)?.name,
            applicationDate: app.applicationDate.toISOString(),
            status: app.status,
            statusNotes: app.adminReview?.notes || null,
            statusFeedback: app.adminReview?.feedback || null,
            statusByCorporate: app.corporateReview?.status || null,
            statusByCorporateNotes: app.corporateReview?.notes || null,
            statusByCorporateFeedback: app.corporateReview?.feedback || null,
            statusHistory: app.statusHistory.map(history => ({
                status: history.status,
                changedAt: history.changedAt.toISOString(),
                changedBy: history.changedBy.toString(),
                notes: history.notes,
                stage: history.stage
            })),
            adminReview: app.adminReview ? {
                reviewedBy: app.adminReview.reviewedBy ? app.adminReview.reviewedBy.toString() : null,
                reviewedAt: app.adminReview.reviewedAt ? app.adminReview.reviewedAt.toISOString() : null,
                status: app.adminReview.status,
                notes: app.adminReview.notes,
                feedback: app.adminReview.feedback
            } : undefined,
            corporateReview: app.corporateReview ? {
                reviewedBy: app.corporateReview.reviewedBy ? app.corporateReview.reviewedBy.toString() : null,
                reviewedAt: app.corporateReview.reviewedAt ? app.corporateReview.reviewedAt.toISOString() : null,
                status: app.corporateReview.status,
                notes: app.corporateReview.notes,
                feedback: app.corporateReview.feedback,
                interviewDate: app.corporateReview.interviewDate?.toISOString(),
                interviewLocation: app.corporateReview.interviewLocation,
                interviewType: app.corporateReview.interviewType
            } : undefined,
            isActive: app.isActive,
            isArchived: app.isArchived,
            createdAt: app.createdAt.toISOString(),
            updatedAt: app.updatedAt.toISOString()
        }));

        const stats: JobApplicationStats = {
            overview: overviewStats[0] || {
                totalApplications: 0,
                pendingApplications: 0,
                approvedApplications: 0,
                rejectedApplications: 0,
                holdApplications: 0,
                shortlistedApplications: 0,
                interviewScheduledApplications: 0,
                interviewCompletedApplications: 0,
                offeredApplications: 0,
                acceptedApplications: 0,
                declinedApplications: 0
            },
            bySource: bySource.map(item => ({
                source: item._id,
                count: item.count
            })),
            byStatus: byStatus.map(item => ({
                status: item._id,
                count: item.count
            })),
            byJob: byJob.map(item => ({
                jobId: item._id.toString(),
                jobTitle: item.jobTitle,
                companyName: item.companyName,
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
            message: 'Job application statistics retrieved successfully'
        });
    } catch (error) {
        console.error('Error in getJobApplicationStats:', error);
        dbError(error, res);
    }
};

// Update job application status (Accept/Reject/Hold)
const updateJobApplicationStatus = async (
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
            JobApplicationStatus.APPROVED,
            JobApplicationStatus.REJECTED,
            JobApplicationStatus.HOLD,
            JobApplicationStatus.SHORTLISTED,
            JobApplicationStatus.INTERVIEW_SCHEDULED
        ];

        if (!validStatuses.includes(status)) {
            res.status(ResponseCode.BAD_REQUEST).json({
                status: false,
                message: 'Invalid status. Must be one of: approved, rejected, hold, shortlisted, interview_scheduled'
            });
            return;
        }

        // Find the application
        const application = await JobApplicationModel.findById(applicationId);
        if (!application) {
            res.status(ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Job application not found'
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
        if (statusUpdate.stage === 'admin_review') {
            application.adminReview = {
                reviewedBy: new mongoose.Types.ObjectId(adminId),
                reviewedAt: new Date(),
                status: status,
                notes: notes,
                feedback: feedback || notes
            };
        }

        // Save the application
        await application.save();

        // Get updated application with populated data
        const updatedApplication = await JobApplicationModel.findById(applicationId)
            .populate({
                path: 'jobId',
                select: 'jobTitle',
                populate: {
                    path: 'postedBy',
                    select: 'basicInformation.companyName'
                }
            })
            .populate('applicantId', 'name email phone skills totalExperience')
            // .populate({
            //     path: 'appliedBy',
            //     select: 'user lastOrganization',
            //     populate: {
            //         path: 'user',
            //         select: 'firstName lastName email profileImage'
            //     }
            // });


        console.log(updatedApplication);
        console.log("formattedApplication");

        // Format response
        const formattedApplication: JobApplicationResponse = {
            _id: updatedApplication!._id.toString(),
            jobId: updatedApplication!.jobId.toString(),
            jobTitle: (updatedApplication!.jobId as any)?.jobTitle || 'N/A',
            companyName: (updatedApplication!.jobId as any)?.postedBy?.basicInformation?.companyName || 'N/A',
            applicantId: updatedApplication!.applicantId.toString(),
            applicantName: (updatedApplication!.applicantId as any)?.name || 'N/A',
            applicantEmail: (updatedApplication!.applicantId as any)?.email || 'N/A',
            applicantPhone: (updatedApplication!.applicantId as any)?.phone?.number,
            applicantSkills: (updatedApplication!.applicantId as any)?.skills || [],
            applicantExperience: (updatedApplication!.applicantId as any)?.totalExperience || 0,
            coverLetter: updatedApplication!.coverLetter,
            resume: updatedApplication!.resume,
            portfolio: updatedApplication!.portfolio,
            expectedSalary: updatedApplication!.expectedSalary,
            salaryCurrency: updatedApplication!.salaryCurrency,
            availabilityDate: updatedApplication!.availabilityDate?.toISOString(),
            noticePeriod: updatedApplication!.noticePeriod,
            source: updatedApplication!.source,
            appliedBy: updatedApplication!.appliedBy?.toString(),
            appliedByName: (updatedApplication!.appliedBy as any)?.name,
            applicationDate: updatedApplication!.applicationDate.toISOString(),
            status: updatedApplication!.status,
            statusHistory: updatedApplication!.statusHistory.map(history => ({
                status: history.status,
                changedAt: history.changedAt.toISOString(),
                changedBy: history.changedBy.toString(),
                notes: history.notes,
                stage: history.stage
            })),
            adminReview: updatedApplication!.adminReview ? {
                reviewedBy: updatedApplication!.adminReview.reviewedBy ? updatedApplication!.adminReview.reviewedBy.toString() : null,
                reviewedAt: updatedApplication!.adminReview.reviewedAt ? updatedApplication!.adminReview.reviewedAt.toISOString() : null,
                status: updatedApplication!.adminReview.status,
                notes: updatedApplication!.adminReview.notes,
                feedback: updatedApplication!.adminReview.feedback
            } : undefined,
            corporateReview: updatedApplication!.corporateReview ? {
                reviewedBy: updatedApplication!.corporateReview.reviewedBy ? updatedApplication!.corporateReview.reviewedBy.toString() : null,
                reviewedAt: updatedApplication!.corporateReview.reviewedAt ? updatedApplication!.corporateReview.reviewedAt.toISOString() : null,
                status: updatedApplication!.corporateReview.status,
                notes: updatedApplication!.corporateReview.notes,
                feedback: updatedApplication!.corporateReview.feedback,
                interviewDate: updatedApplication!.corporateReview.interviewDate?.toISOString(),
                interviewLocation: updatedApplication!.corporateReview.interviewLocation,
                interviewType: updatedApplication!.corporateReview.interviewType
            } : undefined,
            isActive: updatedApplication!.isActive,
            isArchived: updatedApplication!.isArchived,
            createdAt: updatedApplication!.createdAt.toISOString(),
            updatedAt: updatedApplication!.updatedAt.toISOString()
        };

        res.status(ResponseCode.SUCCESS).json({
            status: true,
            data: {
                application: formattedApplication
            },
            message: `Job application ${status} successfully`
        });
    } catch (error) {
        console.error('Error in updateJobApplicationStatus:', error);
        dbError(error, res);
    }
};

// Bulk update job application statuses
const bulkUpdateJobApplicationStatus = async (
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

        if (!Array.isArray(applicationIds) || applicationIds.length === 0) {
            res.status(ResponseCode.BAD_REQUEST).json({
                status: false,
                message: 'Application IDs array is required'
            });
            return;
        }

        // Validate status
        const validStatuses = [
            JobApplicationStatus.APPROVED,
            JobApplicationStatus.REJECTED,
            JobApplicationStatus.HOLD,
            JobApplicationStatus.SHORTLISTED,
            JobApplicationStatus.INTERVIEW_SCHEDULED
        ];

        if (!validStatuses.includes(status)) {
            res.status(ResponseCode.BAD_REQUEST).json({
                status: false,
                message: 'Invalid status. Must be one of: approved, rejected, hold, shortlisted, interview_scheduled'
            });
            return;
        }

        // Validate all application IDs
        const validIds = applicationIds.filter(id => mongoose.Types.ObjectId.isValid(id));
        if (validIds.length !== applicationIds.length) {
            res.status(ResponseCode.BAD_REQUEST).json({
                status: false,
                message: 'Some application IDs are invalid'
            });
            return;
        }

        // Update all applications
        const updatePromises = validIds.map(async (applicationId) => {
            const application = await JobApplicationModel.findById(applicationId);
            if (application) {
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
                        notes: notes,
                        feedback: feedback || notes
                    };
                }

                return application.save();
            }
            return null;
        });

        await Promise.all(updatePromises);

        res.status(ResponseCode.SUCCESS).json({
            status: true,
            data: {
                updatedCount: validIds.length,
                status: status
            },
            message: `${validIds.length} job applications updated to ${status} successfully`
        });
    } catch (error) {
        console.error('Error in bulkUpdateJobApplicationStatus:', error);
        dbError(error, res);
    }
};

const JobApplicationManagementController = {
    getAllJobApplications,
    getApplicationsByJob,
    getJobApplicationStats,
    updateJobApplicationStatus,
    bulkUpdateJobApplicationStatus
};

export default JobApplicationManagementController;


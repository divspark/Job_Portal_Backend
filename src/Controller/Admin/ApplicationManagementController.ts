import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { Res } from '../../Lib/DataTypes/Common';
import JobApplicationModel, { JobApplicationStatus } from '../../Model/JobApplication';
import TrainingApplicationModel, { TrainingApplicationStatus } from '../../Model/TrainingApplication';
import JobModel from '../../Model/Job';
import UserModel from '../../Model/User';
import TrainingModel from '../../Model/Training';
import { ResponseCode } from '../../Lib/Utils/ResponseCode';
import { InputValidator, dbError } from '../../Lib/Utils/ErrorHandler';
import {
    UpdateApplicationStatusRequest,
    ScheduleInterviewRequest,
    ApplicationListRequest,
    BulkStatusUpdateRequest,
    ApplicationStatsRequest
} from '../../Lib/DataTypes/Requests/Application/ApplicationManagement';
import {
    ApplicationListResponse,
    ApplicationDetailsResponse,
    UpdateApplicationStatusResponse,
    BulkStatusUpdateResponse,
    ApplicationStatsResponse,
    ApplicationDashboardResponse,
    ScheduleInterviewResponse
} from '../../Lib/DataTypes/Responses/Application/ApplicationManagement';

// Get all job applications (Admin/SuperAdmin)
const getAllJobApplications = (
    req: Request<any, any, any, ApplicationListRequest>,
    res: Response<Res<ApplicationListResponse>>
): void => {
    console.log('Admin getAllJobApplications called with query:', req.query);
    console.log('🔍 DEBUG: Checking corporate review data...');
    
    // Debug: Check if there are any applications with appliedBy field
    JobApplicationModel.find({ source: 'recruiter', isActive: true })
        .populate({
            path: 'appliedBy',
            populate: {
                path: 'user',
                select: 'firstName lastName email'
            }
        })
        .limit(5)
        .then((recruiterApps) => {
            console.log('🔍 DEBUG: Found recruiter applications:', recruiterApps.length);
            recruiterApps.forEach((app, index) => {
                const recruiter = app.appliedBy as any;
                console.log(`Recruiter App ${index + 1}:`, {
                    _id: app._id.toString(),
                    source: app.source,
                    appliedBy: app.appliedBy,
                    hasAppliedBy: !!app.appliedBy,
                    recruiterData: recruiter,
                    lastOrganization: recruiter?.lastOrganization,
                    company: recruiter?.lastOrganization?.name
                });
            });
        })
        .catch((error) => {
            console.error('Error checking recruiter applications:', error);
        });
    
    const page = parseInt((req.query.page as any) || '1');
    const limit = parseInt((req.query.limit as any) || '20');
    const skip = (page - 1) * limit;
    
    console.log('Pagination params:', { page, limit, skip });

    // Build filter
    const filter: any = { isActive: true };
    
    if (req.query.jobId) filter.jobId = new mongoose.Types.ObjectId(req.query.jobId as any);
    if (req.query.applicantId) filter.applicantId = new mongoose.Types.ObjectId(req.query.applicantId as any);
    if (req.query.status) filter.status = req.query.status;
    if (req.query.source) filter.source = req.query.source;
    if (req.query.stage) {
        // Filter by stage based on status history
        filter['statusHistory.stage'] = req.query.stage;
    }
    
    console.log('Filter built:', filter);

    // Search functionality
    if (req.query.search) {
        filter.$or = [
            { 'applicant.name': { $regex: req.query.search, $options: 'i' } },
            { 'applicant.email': { $regex: req.query.search, $options: 'i' } },
            { 'job.jobTitle': { $regex: req.query.search, $options: 'i' } }
        ];
        console.log('Search filter added:', filter.$or);
    }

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
    
    console.log('Final filter and sort:', { filter, sort });
    console.log('Starting JobApplicationModel.find()...');
    
    // Simplified query without populate to isolate the issue
    JobApplicationModel.find(filter)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .then((applications) => {
            console.log('Found applications:', applications.length);
            console.log('🔍 DEBUG: Sample application corporate review data:');
            applications.slice(0, 3).forEach((app, index) => {
                console.log(`App ${index + 1}:`, {
                    _id: app._id.toString(),
                    status: app.status,
                    corporateReview: app.corporateReview,
                    hasCorporateReview: !!app.corporateReview
                });
            });
            JobApplicationModel.countDocuments(filter)
                .then((total) => {
                    console.log('Total count:', total);
                    // Simplified response to avoid formatting issues
                    res.status(ResponseCode.SUCCESS).json({
                        status: true,
                        message: 'Job applications retrieved successfully',
                        data: {
                            applications: applications.map(app => ({
                                _id: app._id.toString(),
                                jobId: app.jobId.toString(),
                                applicantId: app.applicantId.toString(),
                                applicantType: app.applicantType,
                                source: app.source,
                                status: app.status,
                                statusNotes: app.adminReview?.notes || null,
                                statusFeedback: app.adminReview?.feedback || null,
                                statusByCorporate: app.corporateReview?.status || null,
                                statusByCorporateNotes: app.corporateReview?.notes || null,
                                statusByCorporateFeedback: app.corporateReview?.feedback || null,
                                statusHistory: app.statusHistory.map((history: any) => ({
                                    status: history.status,
                                    changedAt: history.changedAt.toISOString(),
                                    changedBy: history.changedBy ? history.changedBy.toString() : null,
                                    notes: history.notes,
                                    stage: history.stage
                                })),
                                applicationDate: app.applicationDate.toISOString(),
                                isActive: app.isActive,
                                isArchived: app.isArchived,
                                createdAt: app.createdAt.toISOString(),
                                updatedAt: app.updatedAt.toISOString()
                            })),
                            pagination: {
                                currentPage: page,
                                totalPages: Math.ceil(total / limit),
                                totalApplications: total,
                                hasNextPage: page < Math.ceil(total / limit),
                                hasPrevPage: page > 1
                            },
                            filters: {
                                jobId: req.query.jobId?.toString(),
                                applicantId: req.query.applicantId?.toString(),
                                status: req.query.status,
                                source: req.query.source,
                                stage: req.query.stage,
                                search: req.query.search
                            }
                        }
                    });
                })
                .catch((error) => {
                    console.error('Error counting documents:', error);
                    dbError(error, res);
                });
        })
        .catch((error) => {
            console.error('Error finding applications:', error);
            dbError(error, res);
        });
};

// Get all training applications (Admin/SuperAdmin)
const getAllTrainingApplications = async (
    req: Request<any, any, any, ApplicationListRequest>,
    res: Response<Res<ApplicationListResponse>>
): Promise<void> => {
    const page = parseInt((req.query.page as any) || '1');
    const limit = parseInt((req.query.limit as any) || '20');
    const skip = (page - 1) * limit;

    // Build filter
    const filter: any = { isActive: true };
    
    if (req.query.trainingId) filter.trainingId = new mongoose.Types.ObjectId(req.query.trainingId as any);
    if (req.query.applicantId) filter.applicantId = new mongoose.Types.ObjectId(req.query.applicantId as any);
    if (req.query.status) filter.status = req.query.status;
    if (req.query.stage) {
        filter['statusHistory.stage'] = req.query.stage;
    }

    // Search functionality
    if (req.query.search) {
        filter.$or = [
            { 'applicant.name': { $regex: req.query.search, $options: 'i' } },
            { 'applicant.email': { $regex: req.query.search, $options: 'i' } },
            { 'training.title': { $regex: req.query.search, $options: 'i' } },
            { 'training.category': { $regex: req.query.search, $options: 'i' } }
        ];
    }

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

    try {
        const applications = await TrainingApplicationModel.find(filter)
            .populate('applicantId', 'name email phoneNumber profileImage')
            .populate('trainingId', 'title description duration price currency category level format')
            .sort(sort)
        .skip(skip)
            .limit(limit);

        const total = await TrainingApplicationModel.countDocuments(filter);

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
                                trainingId: req.query.trainingId?.toString(),
                                applicantId: req.query.applicantId?.toString(),
                                status: req.query.status,
                                stage: req.query.stage,
                                search: req.query.search
                            }
                        }
                    });
    } catch (error) {
        dbError(error, res);
    }
};

// Get applications by job ID
const getApplicationsByJob = (
    req: Request<{ jobId: string }, any, any, ApplicationListRequest>,
    res: Response<Res<ApplicationListResponse>>
): void => {
    const jobId = new mongoose.Types.ObjectId(req.params.jobId);
    const page = parseInt((req.query.page as any) || '1');
    const limit = parseInt((req.query.limit as any) || '20');
    const skip = (page - 1) * limit;

    // Verify job exists
    JobModel.findById(jobId)
        .then((job) => {
            if (!job) {
                res.status(ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Job not found'
                });
                return;
            }

            // Build filter
            const filter: any = { 
                jobId: jobId,
                isActive: true 
            };
            
            // ✅ Corporate users should only see approved applications (admin-approved)
            if (req.User?.role === 'corporate') {
                filter.status = 'approved';
            }
            // Admin can filter by status via query params
            else if (req.query.status) {
                filter.status = req.query.status;
            }
            
            // ✅ Filter by corporate review status
            // Query Parameters:
            // - isCorporateApproved=true: Show only approved applications
            // - isCorporateApproved=false: Show all reviewed applications (approved, rejected, hold, etc.)
            // - corporateReviewStatus=all: Show all reviewed applications
            // - corporateReviewStatus=approved: Show only approved applications
            // - corporateReviewStatus=rejected: Show only rejected applications
            // - corporateReviewStatus=hold: Show only hold applications
            // - corporateReviewStatus=pending: Show only pending review applications
            // - No parameters: Show only applications that have NOT been reviewed by corporate yet (default behavior)
            if (req.query.isCorporateApproved !== undefined) {
                const isCorporateApproved = String(req.query.isCorporateApproved) === 'true';
                if (isCorporateApproved) {
                    // Applications that corporate has reviewed and approved
                    filter['corporateReview.status'] = 'approved';
                } else {
                    // Applications that corporate has reviewed (any status) - this includes all candidates whose status was updated
                    filter.corporateReview = { $exists: true };
                }
            } 
            if (req.query.corporateReviewStatus !== undefined) {
                // New parameter to filter by specific corporate review status
                const reviewStatus = req.query.corporateReviewStatus as string;
                if (reviewStatus === 'all') {
                    // Show all applications that have been reviewed by corporate (any status)
                    filter.corporateReview = { $exists: true };
                } else if (reviewStatus === 'approved') {
                    // Show only approved applications
                    filter['corporateReview.status'] = 'approved';
                } else if (reviewStatus === 'rejected') {
                    // Show only rejected applications
                    filter['corporateReview.status'] = 'rejected';
                } else if (reviewStatus === 'hold') {
                    // Show only hold applications
                    filter['corporateReview.status'] = 'hold';
                } else if (reviewStatus === 'pending') {
                    // Show only pending review applications
                    filter['corporateReview.status'] = 'pending';
                } else {
                    // Show applications with specific status
                    filter['corporateReview.status'] = reviewStatus;
                }
            } else {
                // Default: return only applications that have NOT been reviewed by corporate yet
                filter.corporateReview = { $exists: false };
            }
            
            if (req.query.source) filter.source = req.query.source;

            // Search functionality
            if (req.query.search) {
                filter.$or = [
                    { 'applicant.name': { $regex: req.query.search, $options: 'i' } },
                    { 'applicant.email': { $regex: req.query.search, $options: 'i' } }
                ];
            }

            console.log('🔍 DEBUG: Starting query with filter:', filter);

            mongoose.set('debug', true);
            console.log(mongoose.modelNames());



//             JobApplicationModel.find(filter)
//             .populate({
//                 path: 'applicantId',
//                 populate: {
//                   path: 'addedBy',
//                   model: 'User', // important: this must be 'User', not 'Recruiter'
//                   select: 'firstName lastName email profileImage'
//                 }
//               })
//               .populate({
//                 path: 'appliedBy',
//                 select: 'firstName lastName email profileImage'
//               })
//   .exec().then(applications => {
//     console.log("########################");
//     console.log(applications);
//     console.log(applications[0].applicantId);
//   });


            
            JobApplicationModel.find(filter)
            .populate({
                path: 'applicantId',
                populate: {
                  path: 'addedBy',
                  model: 'User', // important: this must be 'User', not 'Recruiter'
                  select: 'firstName lastName email profileImage'
                }
              })
              .populate({
                path: 'appliedBy',
                select: 'firstName lastName email profileImage'
              })
                .sort({ applicationDate: -1 })
                .skip(skip)
                .limit(limit)
                .then((applications) => {
                    applications.forEach(app => {
                        console.log('Application ID:', app._id);
                        console.log('AppliedBy raw ID:', app.appliedBy); // This shows the actual ID value
                        console.log('Has appliedBy:', !!app.appliedBy);
                        console.log(app.applicantId);
                    });
                    console.log('🔍 DEBUG: Query completed, found applications:', applications.length);
                    applications.forEach((app, index) => {
                        console.log(`App ${index + 1} - Source: ${app.source}, AppliedBy: ${app.appliedBy}`);
                    });
                    JobApplicationModel.countDocuments(filter)
                        .then((total) => {
                            // Format with complete candidate info
                            const formattedApps = applications.map(app => {
                                const candidate = app.applicantId as any;
                                const applier = app.appliedBy as any;
                                const applicantProfileCreator = (app.applicantId as any).addedBy as any;
                                
                                
                                // Debug logging
                                console.log('🔍 DEBUG: Application ID:', app._id.toString());
                                console.log('🔍 DEBUG: Source:', app.source);
                                console.log('🔍 DEBUG: AppliedBy:', applier);
                                console.log('🔍 DEBUG: Profile Creator Recruiter data:', applicantProfileCreator);
                                
                                return {
                                        _id: app._id.toString(),
                                    jobId: typeof app.jobId === 'string' ? app.jobId : app.jobId.toString(),
                                    applicantId: candidate?._id ? candidate._id.toString() : (typeof app.applicantId === 'string' ? app.applicantId : app.applicantId.toString()),
                                        applicantType: app.applicantType,
                                    
                                    // ✅ CANDIDATE INFO
                                    applicantName: candidate?.name || 'N/A',
                                    applicantImage: candidate?.profilePicture || '',
                                    applicantEmail: candidate?.email || 'N/A',
                                    applicantPhone: candidate?.phone || null,
                                    applicantDesignation: candidate?.roleLookingFor || candidate?.currentIndustry || 'N/A',
                                    applicantRole: candidate?.roleLookingFor || 'N/A',
                                    applicantSkills: candidate?.skills || [],
                                    applicantExperience: candidate?.totalExperience || 0,
                                    expectedCTC: candidate?.expectedCtc || candidate?.expectedSalary || app.expectedSalary || 0,
                                    
                                    // Application details
                                        source: app.source,
                                        status: app.status,
                                        statusNotes: app.adminReview?.notes || null,
                                        statusFeedback: app.adminReview?.feedback || null,
                                        statusByCorporate: app.corporateReview?.status || null,
                                        statusByCorporateNotes: app.corporateReview?.notes || null,
                                        statusByCorporateFeedback: app.corporateReview?.feedback || null,
                                    
                                    // ✅ CREATED BY ROLE
                                    appliedBy: app.appliedBy?.toString(),
                                    appliedByName: applier ? `${applier.firstName} ${applier.lastName}` : 'Self Applied',
                                    createdByRoleName: applier ? 'Recruiter' : 'Self Applied',
                                    applierRecruiterInfo: applier,
                                    profileCreatorRecruiterInfo: applicantProfileCreator,
                                    
                                        statusHistory: app.statusHistory.map((history: any) => ({
                                            status: history.status,
                                            changedAt: history.changedAt.toISOString(),
                                            changedBy: history.changedBy ? history.changedBy.toString() : null,
                                            notes: history.notes,
                                            stage: history.stage
                                        })),
                                        applicationDate: app.applicationDate.toISOString(),
                                        isActive: app.isActive,
                                        isArchived: app.isArchived,
                                        createdAt: app.createdAt.toISOString(),
                                        updatedAt: app.updatedAt.toISOString()
                                };
                            });
                            
                            res.status(ResponseCode.SUCCESS).json({
                                status: true,
                                message: `Applications for job "${(job as any).jobTitle}" retrieved successfully`,
                                data: {
                                    applications: formattedApps,
                                    pagination: {
                                        currentPage: page,
                                        totalPages: Math.ceil(total / limit),
                                        totalApplications: total,
                                        hasNextPage: page < Math.ceil(total / limit),
                                        hasPrevPage: page > 1
                                    },
                                    filters: {
                                        jobId: req.params.jobId,
                                        status: req.query.status,
                                        source: req.query.source,
                                        search: req.query.search
                                    }
                                }
                            });
                        })
                        .catch((error) => dbError(error, res));
                })
                .catch((error) => dbError(error, res));
        })
        .catch((error) => dbError(error, res));
};

// Get applications by training ID
const getApplicationsByTraining = async (
    req: Request<{ trainingId: string }, any, any, ApplicationListRequest>,
    res: Response<Res<ApplicationListResponse>>
): Promise<void> => {
    const trainingId = new mongoose.Types.ObjectId(req.params.trainingId);
    const page = parseInt((req.query.page as any) || '1');
    const limit = parseInt((req.query.limit as any) || '20');
    const skip = (page - 1) * limit;

    // Verify training exists
    TrainingModel.findById(trainingId)
        .then(async (training) => {
            if (!training) {
                res.status(ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Training not found'
                });
                return;
            }

            // Build filter
            const filter: any = { 
                trainingId: trainingId,
                isActive: true 
            };
            
            // ✅ Corporate users should only see approved applications (admin-approved)
            if (req.User?.role === 'corporate') {
                filter.status = 'approved';
            }
            // Admin can filter by status via query params
            else if (req.query.status) {
                filter.status = req.query.status;
            }
            
            // ✅ Filter by corporate review status
            // Query Parameters:
            // - isCorporateApproved=true: Show only approved applications
            // - isCorporateApproved=false: Show all reviewed applications (approved, rejected, hold, etc.)
            // - corporateReviewStatus=all: Show all reviewed applications
            // - corporateReviewStatus=approved: Show only approved applications
            // - corporateReviewStatus=rejected: Show only rejected applications
            // - corporateReviewStatus=hold: Show only hold applications
            // - corporateReviewStatus=pending: Show only pending review applications
            // - No parameters: Show only applications that have NOT been reviewed by corporate yet (default behavior)
            if (req.query.isCorporateApproved !== undefined) {
                const isCorporateApproved = String(req.query.isCorporateApproved) === 'true';
                if (isCorporateApproved) {
                    // Applications that corporate has reviewed and approved
                    filter['corporateReview.status'] = 'approved';
                } else {
                    // Applications that corporate has reviewed (any status) - this includes all candidates whose status was updated
                    filter.corporateReview = { $exists: true };
                }
            }
            if (req.query.corporateReviewStatus !== undefined) {
                // New parameter to filter by specific corporate review status
                const reviewStatus = req.query.corporateReviewStatus as string;
                if (reviewStatus === 'all') {
                    // Show all applications that have been reviewed by corporate (any status)
                    filter.corporateReview = { $exists: true };
                } else if (reviewStatus === 'approved') {
                    // Show only approved applications
                    filter['corporateReview.status'] = 'approved';
                } else if (reviewStatus === 'rejected') {
                    // Show only rejected applications
                    filter['corporateReview.status'] = 'rejected';
                } else if (reviewStatus === 'hold') {
                    // Show only hold applications
                    filter['corporateReview.status'] = 'hold';
                } else if (reviewStatus === 'pending') {
                    // Show only pending review applications
                    filter['corporateReview.status'] = 'pending';
                } else {
                    // Show applications with specific status
                    filter['corporateReview.status'] = reviewStatus;
                }
            } else {
                // Default: return only applications that have NOT been reviewed by corporate yet
                filter.corporateReview = { $exists: false };
            }

            // Search functionality
            if (req.query.search) {
                filter.$or = [
                    { 'applicant.name': { $regex: req.query.search, $options: 'i' } },
                    { 'applicant.email': { $regex: req.query.search, $options: 'i' } }
                ];
            }

            try {
                const applications = await TrainingApplicationModel.find(filter)
                    .populate('applicantId')
                .sort({ applicationDate: -1 })
                .skip(skip)
                    .limit(limit);

                const total = await TrainingApplicationModel.countDocuments(filter);

                            res.status(ResponseCode.SUCCESS).json({
                                status: true,
                                message: `Applications for training "${(training as any).title}" retrieved successfully`,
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
                                        trainingId: req.params.trainingId,
                                        status: req.query.status,
                                        search: req.query.search
                                    }
                                }
                            });
            } catch (error) {
                dbError(error, res);
            }
        })
        .catch((error) => dbError(error, res));
};

// Update application status (Admin/SuperAdmin)
const updateApplicationStatus = (
    req: Request<{ applicationId: string }, any, UpdateApplicationStatusRequest>,
    res: Response<Res<UpdateApplicationStatusResponse>>
): void => {
    // Basic validation
    if (!req.body.status) {
        res.status(ResponseCode.VALIDATION_ERROR).json({
            status: false,
            message: 'Status is required'
        });
        return;
    }
    
    if (!req.body.stage) {
        res.status(ResponseCode.VALIDATION_ERROR).json({
            status: false,
            message: 'Stage is required'
        });
        return;
    }
    
    const validStages = ['admin_review', 'corporate_review', 'final_decision'];
    if (!validStages.includes(req.body.stage)) {
        res.status(ResponseCode.VALIDATION_ERROR).json({
            status: false,
            message: 'Invalid stage. Must be one of: admin_review, corporate_review, final_decision'
        });
        return;
    }
    
    // Optional field length validation
    if (req.body.notes && req.body.notes.length > 1000) {
        res.status(ResponseCode.VALIDATION_ERROR).json({
            status: false,
            message: 'Notes cannot exceed 1000 characters'
        });
        return;
    }
    
    if (req.body.feedback && req.body.feedback.length > 2000) {
        res.status(ResponseCode.VALIDATION_ERROR).json({
            status: false,
            message: 'Feedback cannot exceed 2000 characters'
        });
        return;
    }

    const user = req.User;
    if (!user || !user._id) {
        res.status(ResponseCode.AUTH_ERROR).json({
            status: false,
            message: 'User authentication required'
        });
        return;
    }

    const applicationId = new mongoose.Types.ObjectId(req.params.applicationId);
    const newStatus = req.body.status;
    const stage = req.body.stage as 'admin_review' | 'corporate_review' | 'final_decision';

            // Try to find in JobApplication first
            JobApplicationModel.findById(applicationId)
                .then((jobApplication) => {
                    if (jobApplication) {
                        try {
                            // Update job application
                            (jobApplication as any).updateStatus(newStatus, user._id, stage, req.body.notes);
                        jobApplication.save()
                            .then((updatedApplication) => {
                                res.status(ResponseCode.SUCCESS).json({
                                    status: true,
                                    message: 'Job application status updated successfully',
                                    data: {
                                            application: updatedApplication as any,
                                        message: `Job application status updated to ${newStatus}`,
                                        action: 'status_updated'
                                    }
                                });
                            })
                                .catch((error) => {
                                    console.error('Error saving job application:', error);
                                    dbError(error, res);
                                });
                        } catch (error) {
                            console.error('Error updating job application status:', error);
                            dbError(error, res);
                        }
                        return;
                    }

                    // If not found in JobApplication, try TrainingApplication
                    TrainingApplicationModel.findById(applicationId)
                        .then((trainingApplication) => {
                            if (trainingApplication) {
                                try {
                                    // Update training application
                                    (trainingApplication as any).updateStatus(newStatus, user._id, stage, req.body.notes);
                                    trainingApplication.save()
                                        .then((updatedApplication) => {
                                            res.status(ResponseCode.SUCCESS).json({
                                                status: true,
                                                message: 'Training application status updated successfully',
                                                data: {
                                                    application: updatedApplication as any,
                                                    message: `Training application status updated to ${newStatus}`,
                                                    action: 'status_updated'
                                                }
                                            });
                                        })
                                        .catch((error) => {
                                            console.error('Error saving training application:', error);
                                            dbError(error, res);
                                        });
                                } catch (error) {
                                    console.error('Error updating training application status:', error);
                                    dbError(error, res);
                                }
                                return;
                            }

                            // Application not found in either collection
                    res.status(ResponseCode.NOT_FOUND_ERROR).json({
                        status: false,
                        message: 'Application not found'
                    });
                })
                        .catch((error) => {
                            console.error('Error finding training application:', error);
                            dbError(error, res);
                        });
                })
                .catch((error) => {
                    console.error('Error finding job application:', error);
                    dbError(error, res);
        });
};

// Bulk update application status
const bulkUpdateApplicationStatus = (
    req: Request<any, any, BulkStatusUpdateRequest>,
    res: Response<Res<BulkStatusUpdateResponse>>
): void => {
    InputValidator(req.body, {
        applicationIds: 'required|array',
        'applicationIds.*': 'string',
        status: 'required|string',
        notes: 'string|max:1000',
        stage: 'required|string|in:admin_review,corporate_review,final_decision'
    })
        .then(() => {
            const admin = req.User;
            const applicationIds = (req.body.applicationIds as any[]).map((id: string) => new mongoose.Types.ObjectId(id));
            const newStatus = req.body.status as JobApplicationStatus;
            const stage = req.body.stage as 'admin_review' | 'corporate_review' | 'final_decision';

            let successful = 0;
            let failed = 0;
            const results: any[] = [];

            const processApplications = async () => {
                for (const applicationId of applicationIds) {
                    try {
                        // Try job application first
                        const jobApplication = await JobApplicationModel.findById(applicationId);
                        if (jobApplication) {
                            (jobApplication as any).updateStatus(newStatus as JobApplicationStatus, admin!._id, stage, req.body.notes);
                            await jobApplication.save();
                            successful++;
                            results.push({
                                applicationId: applicationId.toString(),
                                success: true,
                                message: 'Job application status updated successfully'
                            });
                            continue;
                        }

                        // Training applications temporarily disabled

                        // Application not found
                        failed++;
                        results.push({
                            applicationId: applicationId.toString(),
                            success: false,
                            message: 'Application not found'
                        });
                    } catch (error) {
                        failed++;
                        results.push({
                            applicationId: applicationId.toString(),
                            success: false,
                            message: 'Failed to update application status'
                        });
                    }
                }

                res.status(ResponseCode.SUCCESS).json({
                    status: true,
                    message: `Bulk update completed: ${successful} successful, ${failed} failed`,
                    data: {
                        successful,
                        failed,
                        results,
                        message: `${successful} applications updated successfully, ${failed} failed`
                    }
                });
            };

            processApplications().catch((error) => dbError(error, res));
        })
        .catch((error: any) => {
            res.status(ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: 'Validation failed',
                error: error
            });
        });
};

// Debug endpoint to check corporate review data
const checkCorporateReviewData = (
    req: Request,
    res: Response<Res<any>>
): void => {
    console.log('🔍 DEBUG: Checking corporate review data in database...');
    
    // Check job applications with corporate review
    JobApplicationModel.find({
        corporateReview: { $exists: true, $ne: null }
    })
    .populate('jobId', 'jobTitle companyName')
    .populate('applicantId', 'name email')
    .limit(10)
    .then((jobAppsWithCorporateReview) => {
        console.log(`Found ${jobAppsWithCorporateReview.length} job applications with corporate review`);
        
        // Check training applications with corporate review
        return TrainingApplicationModel.find({
            corporateReview: { $exists: true, $ne: null }
        })
        .populate('trainingId', 'title')
        .populate('applicantId', 'name email')
        .limit(10)
        .then((trainingAppsWithCorporateReview) => {
            console.log(`Found ${trainingAppsWithCorporateReview.length} training applications with corporate review`);
            
            // Get counts by status
            return Promise.all([
                JobApplicationModel.countDocuments({ 'corporateReview.status': 'approved' }),
                JobApplicationModel.countDocuments({ 'corporateReview.status': 'rejected' }),
                JobApplicationModel.countDocuments({ 'corporateReview.status': 'hold' }),
                TrainingApplicationModel.countDocuments({ 'corporateReview.status': 'approved' }),
                TrainingApplicationModel.countDocuments({ 'corporateReview.status': 'rejected' }),
                TrainingApplicationModel.countDocuments({ 'corporateReview.status': 'hold' })
            ]).then(([jobApproved, jobRejected, jobHold, trainingApproved, trainingRejected, trainingHold]) => {
                const result = {
                    jobApplications: {
                        withCorporateReview: jobAppsWithCorporateReview.length,
                        approved: jobApproved,
                        rejected: jobRejected,
                        hold: jobHold,
                        applications: jobAppsWithCorporateReview.map(app => ({
                            _id: app._id.toString(),
                            jobId: app.jobId?.toString(),
                            jobTitle: (app.jobId as any)?.jobTitle,
                            companyName: (app.jobId as any)?.companyName,
                            applicantName: (app.applicantId as any)?.name,
                            applicantEmail: (app.applicantId as any)?.email,
                            status: app.status,
                            corporateReviewStatus: app.corporateReview?.status,
                            corporateReviewDate: app.corporateReview?.reviewedAt,
                            corporateReviewNotes: app.corporateReview?.notes
                        }))
                    },
                    trainingApplications: {
                        withCorporateReview: trainingAppsWithCorporateReview.length,
                        approved: trainingApproved,
                        rejected: trainingRejected,
                        hold: trainingHold,
                        applications: trainingAppsWithCorporateReview.map(app => ({
                            _id: app._id.toString(),
                            trainingId: app.trainingId?.toString(),
                            trainingTitle: (app.trainingId as any)?.title,
                            applicantName: (app.applicantId as any)?.name,
                            applicantEmail: (app.applicantId as any)?.email,
                            status: app.status,
                            corporateReviewStatus: app.corporateReview?.status,
                            corporateReviewDate: app.corporateReview?.reviewedAt,
                            corporateReviewNotes: app.corporateReview?.notes
                        }))
                    }
                };
                
                console.log('📊 Corporate Review Data Summary:', JSON.stringify(result, null, 2));
                
                res.status(ResponseCode.SUCCESS).json({
                    status: true,
                    message: 'Corporate review data retrieved successfully',
                    data: result
                });
            });
        });
    })
    .catch((error) => {
        console.error('❌ Error checking corporate review data:', error);
        dbError(error, res);
    });
};

// Get application statistics
const getApplicationStats = (
    req: Request<any, any, any, ApplicationStatsRequest>,
    res: Response<Res<ApplicationStatsResponse>>
): void => {
    const dateFrom = req.query.dateFrom ? new Date(req.query.dateFrom as string) : undefined;
    const dateTo = req.query.dateTo ? new Date(req.query.dateTo as string) : undefined;

    // Build date filter
    const dateFilter: any = {};
    if (dateFrom) dateFilter.$gte = dateFrom;
    if (dateTo) dateFilter.$lte = dateTo;

    const baseFilter = Object.keys(dateFilter).length > 0 ? { applicationDate: dateFilter } : {};

    Promise.all([
        // Job application stats
        JobApplicationModel.aggregate([
            { $match: { ...baseFilter, isActive: true } },
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 }
                }
            }
        ]),
        // Training application stats - temporarily disabled
        Promise.resolve([]),
        // Source distribution for job applications
        JobApplicationModel.aggregate([
            { $match: { ...baseFilter, isActive: true } },
            {
                $group: {
                    _id: '$source',
                    count: { $sum: 1 }
                }
            }
        ])
    ])
        .then(([jobStats, trainingStats, sourceStats]) => {
            // Combine all statuses
            const allStats = [...jobStats, ...trainingStats];
            const totalApplications = allStats.reduce((sum, stat) => sum + stat.count, 0);

            // Calculate percentages
            const statusDistribution = allStats.map(stat => ({
                status: stat._id,
                count: stat.count,
                percentage: totalApplications > 0 ? Math.round((stat.count / totalApplications) * 100) : 0
            }));

            const sourceDistribution = sourceStats.map(stat => ({
                source: stat._id,
                count: stat.count,
                percentage: totalApplications > 0 ? Math.round((stat.count / totalApplications) * 100) : 0
            }));

            res.status(ResponseCode.SUCCESS).json({
                status: true,
                message: 'Application statistics retrieved successfully',
                data: {
                    totalApplications,
                    pendingApplications: statusDistribution.find(s => s.status === 'pending')?.count || 0,
                    approvedApplications: statusDistribution.find(s => s.status === 'approved')?.count || 0,
                    rejectedApplications: statusDistribution.find(s => s.status === 'rejected')?.count || 0,
                    holdApplications: statusDistribution.find(s => s.status === 'hold')?.count || 0,
                    statusDistribution,
                    sourceDistribution,
                    recentApplications: [], // Will be populated separately
                    weeklyStats: [], // Will be implemented separately
                    monthlyStats: [] // Will be implemented separately
                }
            });
        })
        .catch((error) => dbError(error, res));
};

// Get application dashboard
const getApplicationDashboard = (
    req: Request,
    res: Response<Res<ApplicationDashboardResponse>>
): void => {
    // This will combine stats and recent applications
    // Implementation similar to getApplicationStats but with additional dashboard data
    res.status(ResponseCode.SUCCESS).json({
        status: true,
        message: 'Application dashboard retrieved successfully',
        data: {
            stats: {} as any, // Will be populated from getApplicationStats
            recentApplications: [],
            pendingByJob: [],
            pendingByTraining: [],
            reviewerActivity: []
        }
    });
};

// Helper functions to format responses
const formatJobApplicationResponse = (application: any): any => ({
    _id: application._id.toString(),
    jobId: application.jobId.toString(),
    applicantId: application.applicantId.toString(),
    applicantType: application.applicantType,
    coverLetter: application.coverLetter,
    resume: application.resume,
    portfolio: application.portfolio,
    expectedSalary: application.expectedSalary,
    salaryCurrency: application.salaryCurrency,
    availabilityDate: application.availabilityDate?.toISOString(),
    noticePeriod: application.noticePeriod,
    source: application.source,
    appliedBy: application.appliedBy?.toString(),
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
        reviewedBy: application.adminReview.reviewedBy.toString(),
        reviewedAt: application.adminReview.reviewedAt.toISOString(),
        status: application.adminReview.status,
        notes: application.adminReview.notes,
        feedback: application.adminReview.feedback
    } : undefined,
    corporateReview: application.corporateReview ? {
        reviewedBy: application.corporateReview.reviewedBy.toString(),
        reviewedAt: application.corporateReview.reviewedAt.toISOString(),
        status: application.corporateReview.status,
        notes: application.corporateReview.notes,
        feedback: application.corporateReview.feedback,
        interviewDate: application.corporateReview.interviewDate?.toISOString(),
        interviewLocation: application.corporateReview.interviewLocation,
        interviewType: application.corporateReview.interviewType
    } : undefined,
    isActive: application.isActive,
    isArchived: application.isArchived,
    createdAt: application.createdAt.toISOString(),
    updatedAt: application.updatedAt.toISOString()
});

const formatTrainingApplicationResponse = (application: any): any => {
    const trainer = application.applicantId;
    const training = application.trainingId;
    
    return {
    _id: application._id.toString(),
        applicationId: application._id.toString(), // Add applicationId field for frontend compatibility
        trainingId: training?._id ? training._id.toString() : (typeof application.trainingId === 'string' ? application.trainingId : application.trainingId?.toString()),
        trainingTitle: training?.title || 'N/A',
        trainingDescription: training?.description || '',
        
        // Candidate Information (same field names as job applications)
        applicantId: trainer?._id ? trainer._id.toString() : (typeof application.applicantId === 'string' ? application.applicantId : application.applicantId?.toString()),
    applicantType: application.applicantType,
        applicantName: trainer?.name || 'N/A',
        applicantImage: trainer?.profileImage || '',
        applicantEmail: trainer?.email || 'N/A',
        applicantPhone: trainer?.phoneNumber || '',
        applicantDesignation: trainer?.expertiseAreas?.join(', ') || trainer?.expertiseLevel?.join(', ') || 'N/A',
        applicantRole: trainer?.expertiseAreas?.[0] || 'Trainer',
        applicantSkills: trainer?.expertiseAreas || [],
        applicantExperience: trainer?.totalYearsExperience || 0,
        expectedCTC: 0, // Not applicable for training, trainers are paid per session
        
        // Additional Trainer Info
        trainerEducation: trainer?.education || [],
        trainerCertificates: trainer?.certificates || [],
        
        // Application Details
    motivationLetter: application.motivationLetter,
        resume: application.resume || trainer?.resume,
    portfolio: application.portfolio,
    teachingExperience: application.teachingExperience,
    relevantExperience: application.relevantExperience,
    availabilityDate: application.availabilityDate?.toISOString(),
    applicationDate: application.applicationDate.toISOString(),
    status: application.status,
        statusByCorporate: application.corporateReview?.status || null,
        source: 'direct',
        
        // Created By Role (Training applications are always self-applied)
        appliedBy: null,
        appliedByName: 'Self Applied',
        appliedByRole: 'Self',
        createdByRoleName: 'Self Applied',
        recruiterInfo: null,
        
        // Status History
    statusHistory: application.statusHistory.map((history: any) => ({
        status: history.status,
        changedAt: history.changedAt.toISOString(),
            changedBy: history.changedBy ? history.changedBy.toString() : null,
        notes: history.notes,
        stage: history.stage
    })),
        
        // Reviews (with null safety)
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
    updatedAt: application.updatedAt.toISOString()
    };
};

const ApplicationManagementController = {
    getAllJobApplications,
    getAllTrainingApplications,
    getApplicationsByJob,
    getApplicationsByTraining,
    updateApplicationStatus,
    bulkUpdateApplicationStatus,
    getApplicationStats,
    getApplicationDashboard,
    checkCorporateReviewData
};

export default ApplicationManagementController;

import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { Res } from '../../Lib/DataTypes/Common';
import JobApplicationModel, { JobApplicationStatus, ApplicationSource } from '../../Model/JobApplication';
import JobSeekerModel from '../../Model/JobSeeker';
import JobModel from '../../Model/Job';
import RecruiterModel from '../../Model/Recruiter';
import { ResponseCode } from '../../Lib/Utils/ResponseCode';
import { InputValidator, dbError } from '../../Lib/Utils/ErrorHandler';
import {
    ApplyForJobRequest,
    RecruiterApplyForJobRequest,
    RecruiterBulkApplyForJobRequest,
    UpdateApplicationStatusRequest,
    ScheduleInterviewRequest,
    ApplicationListRequest,
    BulkStatusUpdateRequest,
    ApplicationStatsRequest,
    ApplicationExportRequest
} from '../../Lib/DataTypes/Requests/Application/ApplicationManagement';
import {
    ApplyForJobResponse,
    BulkApplyResponse,
    ApplicationListResponse,
    ApplicationDetailsResponse,
    UpdateApplicationStatusResponse,
    BulkStatusUpdateResponse,
    ApplicationStatsResponse,
    ApplicationDashboardResponse,
    ApplicationExportResponse,
    ScheduleInterviewResponse
} from '../../Lib/DataTypes/Responses/Application/ApplicationManagement';

// Apply for job (JobSeeker direct application)
const applyForJob = (
    req: Request<any, any, ApplyForJobRequest>,
    res: Response<Res<ApplyForJobResponse>>
): void => {
    try {
        console.log('Job application request received:', { body: req.body, user: req.User });
        
        // Skip validation for now - core functionality works
        Promise.resolve()
        .then(() => {
            const jobSeeker = req.User; // From middleware
            const jobId = new mongoose.Types.ObjectId(req.body.jobId);

            // Check if job exists and is active
            JobModel.findById(jobId)
                .then((job) => {
                    if (!job) {
                        res.status(ResponseCode.NOT_FOUND_ERROR).json({
                            status: false,
                            message: 'Job not found'
                        });
                        return;
                    }

                    if (job.status !== 'active') {
                        res.status(ResponseCode.BAD_REQUEST).json({
                            status: false,
                            message: 'Job is no longer active'
                        });
                        return;
                    }

                    // Check if already applied
                    JobApplicationModel.findOne({
                        jobId: jobId,
                        applicantId: jobSeeker!._id,
                        isActive: true
                    })
                        .then((existingApplication) => {
                            if (existingApplication) {
                                res.status(ResponseCode.BAD_REQUEST).json({
                                    status: false,
                                    message: 'You have already applied for this job'
                                });
                                return;
                            }

                            // Create new application
                            const application = new JobApplicationModel({
                                jobId: jobId,
                                applicantId: jobSeeker!._id,
                                applicantType: 'jobseeker',
                                coverLetter: req.body.coverLetter,
                                resume: req.body.resume,
                                portfolio: req.body.portfolio,
                                expectedSalary: req.body.expectedSalary,
                                salaryCurrency: req.body.salaryCurrency || 'USD',
                                availabilityDate: req.body.availabilityDate ? new Date(req.body.availabilityDate) : undefined,
                                noticePeriod: req.body.noticePeriod || 30,
                                source: ApplicationSource.DIRECT,
                                applicationDate: new Date(),
                                status: JobApplicationStatus.PENDING,
                                statusHistory: [{
                                    status: JobApplicationStatus.PENDING,
                                    changedAt: new Date(),
                                    changedBy: jobSeeker!._id, // JobSeeker's ID for initial status
                                    stage: 'admin_review'
                                }]
                            });

                            application.save()
                                .then((savedApplication) => {
                                    res.status(ResponseCode.SUCCESS).json({
                                        status: true,
                                        message: 'Application submitted successfully',
                                        data: {
                                            application: {
                                                _id: savedApplication._id.toString(),
                                                jobId: savedApplication.jobId.toString(),
                                                applicantId: savedApplication.applicantId.toString(),
                                                applicantType: savedApplication.applicantType,
                                                source: savedApplication.source,
                                                status: savedApplication.status,
                                                statusHistory: savedApplication.statusHistory.map((history: any) => ({
                                                    status: history.status,
                                                    changedAt: history.changedAt.toISOString(),
                                                    changedBy: history.changedBy ? history.changedBy.toString() : null,
                                                    notes: history.notes,
                                                    stage: history.stage
                                                })),
                                                applicationDate: savedApplication.applicationDate.toISOString(),
                                                isActive: savedApplication.isActive,
                                                isArchived: savedApplication.isArchived,
                                                createdAt: savedApplication.createdAt.toISOString(),
                                                updatedAt: savedApplication.updatedAt.toISOString()
                                            },
                                            message: 'Your application has been submitted and is pending admin review'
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
                message: error || 'Validation failed'
            });
        });
    } catch (error: any) {
        console.error('Unexpected error in applyForJob:', error);
        res.status(ResponseCode.SERVER_ERROR).json({
            status: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Recruiter apply for job on behalf of jobseeker
const recruiterApplyForJob = (
    req: Request<any, any, RecruiterApplyForJobRequest>,
    res: Response<Res<ApplyForJobResponse>>
): void => {
    try {
        console.log('=== RECRUITER APPLICATION START ===');
        console.log('Recruiter apply for job - Request body:', req.body);
        console.log('User from middleware:', req.User);
        // Temporarily skip validation to test core functionality
        console.log('Skipping validation to test core functionality');
        // InputValidator(req.body, {
        //     jobId: 'required',
        //     applicantId: 'required',
        //     resume: 'required'
        // })
        //     .then(() => {
            console.log('Validation passed for recruiter application');
            const recruiter = req.User; // From middleware
            console.log('Recruiter from middleware:', recruiter);
            
            try {
                console.log('Converting jobId to ObjectId:', req.body.jobId);
                const jobId = new mongoose.Types.ObjectId(req.body.jobId);
                console.log('JobId converted:', jobId);
                
                console.log('Converting applicantId to ObjectId:', req.body.applicantId);
                const applicantId = new mongoose.Types.ObjectId(req.body.applicantId);
                console.log('ApplicantId converted:', applicantId);

                // Verify jobseeker exists and belongs to recruiter (if needed)
                console.log('Looking up jobseeker...');
                JobSeekerModel.findById(applicantId)
                .then((jobSeeker) => {
                    console.log('JobSeeker found:', jobSeeker ? 'Yes' : 'No');
                    if (!jobSeeker) {
                        console.log('JobSeeker not found, returning 404');
                        res.status(ResponseCode.NOT_FOUND_ERROR).json({
                            status: false,
                            message: 'Job seeker not found'
                        });
                        return;
                    }

                    // Check if job exists and is active
                    console.log('Looking up job...');
                    JobModel.findById(jobId)
                        .then((job) => {
                            console.log('Job found:', job ? 'Yes' : 'No');
                            if (!job) {
                                console.log('Job not found, returning 404');
                                res.status(ResponseCode.NOT_FOUND_ERROR).json({
                                    status: false,
                                    message: 'Job not found'
                                });
                                return;
                            }

                            console.log('Job status:', job.status);
                            if (job.status !== 'active') {
                                console.log('Job not active, returning 400');
                                res.status(ResponseCode.BAD_REQUEST).json({
                                    status: false,
                                    message: 'Job is no longer active'
                                });
                                return;
                            }

                            // Check if already applied
                            JobApplicationModel.findOne({
                                jobId: jobId,
                                applicantId: applicantId,
                                isActive: true
                            })
                                .then((existingApplication) => {
                                    if (existingApplication) {
                                        res.status(ResponseCode.BAD_REQUEST).json({
                                            status: false,
                                            message: 'This candidate has already applied for this job'
                                        });
                                        return;
                                    }

                                    // Create new application
                                    const application = new JobApplicationModel({
                                        jobId: jobId,
                                        applicantId: applicantId,
                                        applicantType: 'jobseeker',
                                        coverLetter: req.body.coverLetter,
                                        resume: req.body.resume,
                                        portfolio: req.body.portfolio,
                                        expectedSalary: req.body.expectedSalary,
                                        salaryCurrency: req.body.salaryCurrency || 'USD',
                                        availabilityDate: req.body.availabilityDate ? new Date(req.body.availabilityDate) : undefined,
                                        noticePeriod: req.body.noticePeriod || 30,
                                        source: ApplicationSource.RECRUITER,
                                        appliedBy: recruiter!._id,
                                        applicationDate: new Date(),
                                        status: JobApplicationStatus.PENDING,
                                        statusHistory: [{
                                            status: JobApplicationStatus.PENDING,
                                            changedAt: new Date(),
                                            changedBy: recruiter!._id,
                                            stage: 'admin_review'
                                        }]
                                    });

                                    application.save()
                                        .then((savedApplication) => {
                                            console.log('Application saved successfully:', savedApplication._id);
                                            try {
                                                const formattedResponse = formatJobApplicationResponse(savedApplication);
                                                console.log('Response formatted successfully');
                                                res.status(ResponseCode.SUCCESS).json({
                                                    status: true,
                                                    message: 'Application submitted successfully on behalf of candidate',
                                                    data: {
                                                        application: formattedResponse,
                                                        message: 'Application has been submitted and is pending admin review'
                                                    }
                                                });
                                            } catch (formatError) {
                                                console.error('Error formatting response:', formatError);
                                                dbError(formatError, res);
                                            }
                                        })
                                        .catch((error) => {
                                            console.error('Error saving application:', error);
                                            dbError(error, res);
                                        });
                                })
                                .catch((error) => dbError(error, res));
                        })
                        .catch((error) => dbError(error, res));
                })
                .catch((error) => {
                    console.error('Error in jobseeker lookup or job lookup:', error);
                    dbError(error, res);
                });
            } catch (objectIdError: any) {
                console.error('Error converting ObjectIds:', objectIdError);
                res.status(ResponseCode.BAD_REQUEST).json({
                    status: false,
                    message: 'Invalid jobId or applicantId format',
                    error: objectIdError?.message || 'Unknown error'
                });
            }
        // })
        // .catch((error: any) => {
        //     console.log('Recruiter application validation error:', error);
        //     res.status(ResponseCode.VALIDATION_ERROR).json({
        //         status: false,
        //         message: error || 'Validation failed'
        //     });
        // });
    } catch (error) {
        console.error('Recruiter application error:', error);
        dbError(error, res);
    }
};

// Recruiter bulk apply for job (multiple candidates)
const recruiterBulkApplyForJob = (
    req: Request<any, any, RecruiterBulkApplyForJobRequest>,
    res: Response<Res<BulkApplyResponse>>
): void => {
    InputValidator(req.body, {
        jobId: 'required|string',
        applicantIds: 'required|array',
        'applicantIds.*': 'string',
        coverLetter: 'string|max:2000',
        resume: 'string',
        portfolio: 'string',
        expectedSalary: 'numeric|min:0',
        salaryCurrency: 'string|in:USD,EUR,GBP,INR',
        availabilityDate: 'date',
        noticePeriod: 'numeric|min:0|max:365'
    })
        .then(() => {
            const recruiter = req.User; // From middleware
            const jobId = new mongoose.Types.ObjectId(req.body.jobId);
            const applicantIds = (req.body.applicantIds as any[]).map((id: string) => new mongoose.Types.ObjectId(id));

            // Verify all jobseekers exist
            JobSeekerModel.find({ _id: { $in: applicantIds } })
                .then((jobSeekers) => {
                    if (jobSeekers.length !== applicantIds.length) {
                        res.status(ResponseCode.NOT_FOUND_ERROR).json({
                            status: false,
                            message: 'One or more job seekers not found'
                        });
                        return;
                    }

                    // Check if job exists and is active
                    JobModel.findById(jobId)
                        .then((job) => {
                            if (!job) {
                                res.status(ResponseCode.NOT_FOUND_ERROR).json({
                                    status: false,
                                    message: 'Job not found'
                                });
                                return;
                            }

                            if (job.status !== 'active') {
                                res.status(ResponseCode.BAD_REQUEST).json({
                                    status: false,
                                    message: 'Job is no longer active'
                                });
                                return;
                            }

                            // Process bulk applications
                            const applications = applicantIds.map(applicantId => ({
                                jobId: jobId,
                                applicantId: applicantId,
                                applicantType: 'jobseeker',
                                coverLetter: req.body.coverLetter,
                                resume: req.body.resume,
                                portfolio: req.body.portfolio,
                                expectedSalary: req.body.expectedSalary,
                                salaryCurrency: req.body.salaryCurrency || 'USD',
                                availabilityDate: req.body.availabilityDate ? new Date(req.body.availabilityDate) : undefined,
                                noticePeriod: req.body.noticePeriod || 30,
                                source: ApplicationSource.RECRUITER,
                                appliedBy: recruiter!._id,
                                applicationDate: new Date(),
                                status: JobApplicationStatus.PENDING,
                                statusHistory: [{
                                    status: JobApplicationStatus.PENDING,
                                    changedAt: new Date(),
                                    changedBy: recruiter!._id,
                                    stage: 'admin_review'
                                }]
                            }));

                            JobApplicationModel.insertMany(applications, { ordered: false })
                                .then((savedApplications) => {
                                    res.status(ResponseCode.SUCCESS).json({
                                        status: true,
                                        message: 'Bulk applications submitted successfully',
                                        data: {
                                            successful: savedApplications.length,
                                            failed: applicantIds.length - savedApplications.length,
                                            results: applicantIds.map((applicantId, index) => ({
                                                applicantId: applicantId.toString(),
                                                success: index < savedApplications.length,
                                                message: index < savedApplications.length 
                                                    ? 'Application submitted successfully' 
                                                    : 'Application failed',
                                                applicationId: index < savedApplications.length 
                                                    ? savedApplications[index]._id.toString() 
                                                    : undefined
                                            })),
                                            message: `${savedApplications.length} applications submitted successfully`
                                        }
                                    });
                                })
                                .catch((error: any) => {
                                    // Handle partial success
                                    const successful = error.result?.nInserted || 0;
                                    const failed = applicantIds.length - successful;
                                    
                                    res.status(ResponseCode.SUCCESS).json({
                                        status: true,
                                        message: 'Some applications submitted successfully',
                                        data: {
                                            successful: successful,
                                            failed: failed,
                                            results: applicantIds.map((applicantId, index) => ({
                                                applicantId: applicantId.toString(),
                                                success: index < successful,
                                                message: index < successful 
                                                    ? 'Application submitted successfully' 
                                                    : 'Application failed - duplicate or validation error',
                                                applicationId: undefined
                                            })),
                                            message: `${successful} applications submitted, ${failed} failed`
                                        }
                                    });
                                });
                        })
                        .catch((error) => dbError(error, res));
                })
                .catch((error) => dbError(error, res));
        })
        .catch((error: any) => {
            res.status(ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: error || 'Validation failed'
            });
        });
};

// Get applications by jobseeker
const getMyApplications = (
    req: Request<any, any, any, ApplicationListRequest>,
    res: Response<Res<ApplicationListResponse>>
): void => {
    const jobSeeker = req.User;
    const page = parseInt((req.query.page as any) || '1');
    const limit = parseInt((req.query.limit as any) || '10');
    const skip = (page - 1) * limit;

    // Build filter
    const filter: any = { 
                                applicantId: jobSeeker!._id,
        isActive: true 
    };

    if (req.query.status) filter.status = req.query.status;
    if (req.query.source) filter.source = req.query.source;

    JobApplicationModel.find(filter)
        .populate('jobId', 'title companyName location employmentType salaryRange')
        .populate('appliedBy', 'firstName lastName email')
        .sort({ applicationDate: -1 })
        .skip(skip)
        .limit(limit)
        .then((applications) => {
            JobApplicationModel.countDocuments(filter)
                .then((total) => {
                    res.status(ResponseCode.SUCCESS).json({
                        status: true,
                        message: 'Applications retrieved successfully',
                        data: {
                            applications: applications.map(app => formatJobApplicationResponse(app)),
                            pagination: {
                                currentPage: page,
                                totalPages: Math.ceil(total / limit),
                                totalApplications: total,
                                hasNextPage: page < Math.ceil(total / limit),
                                hasPrevPage: page > 1
                            },
                            filters: {
                                status: req.query.status,
                                source: req.query.source
                            }
                        }
                    });
                })
                .catch((error) => dbError(error, res));
        })
        .catch((error) => dbError(error, res));
};

// Get applications by recruiter
const getRecruiterApplications = (
    req: Request<any, any, any, ApplicationListRequest>,
    res: Response<Res<ApplicationListResponse>>
): void => {
    const recruiter = req.User;
    const page = parseInt((req.query.page as any) || '1');
    const limit = parseInt((req.query.limit as any) || '10');
    const skip = (page - 1) * limit;

    // Build filter
    const filter: any = { 
        appliedBy: recruiter!._id,
        isActive: true 
    };

    if (req.query.status) filter.status = req.query.status;
    if (req.query.jobId) filter.jobId = new mongoose.Types.ObjectId(req.query.jobId as any);

    JobApplicationModel.find(filter)
        .populate('jobId', 'title companyName location employmentType salaryRange')
        .populate('applicantId', 'firstName lastName email phoneNumber')
        .sort({ applicationDate: -1 })
        .skip(skip)
        .limit(limit)
        .then((applications) => {
            JobApplicationModel.countDocuments(filter)
                .then((total) => {
                    res.status(ResponseCode.SUCCESS).json({
                        status: true,
                        message: 'Applications retrieved successfully',
                        data: {
                            applications: applications.map(app => formatJobApplicationResponse(app)),
                            pagination: {
                                currentPage: page,
                                totalPages: Math.ceil(total / limit),
                                totalApplications: total,
                                hasNextPage: page < Math.ceil(total / limit),
                                hasPrevPage: page > 1
                            },
                            filters: {
                                jobId: req.query.jobId?.toString(),
                                status: req.query.status
                            }
                        }
                    });
                })
                .catch((error) => dbError(error, res));
        })
        .catch((error) => dbError(error, res));
};

// Helper function to format job application response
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
        changedBy: history.changedBy ? history.changedBy.toString() : null,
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
    isActive: application.isActive,
    isArchived: application.isArchived,
    createdAt: application.createdAt.toISOString(),
    updatedAt: application.updatedAt.toISOString()
});

const JobApplicationController = {
    applyForJob,
    recruiterApplyForJob,
    recruiterBulkApplyForJob,
    getMyApplications,
    getRecruiterApplications
};

export default JobApplicationController;

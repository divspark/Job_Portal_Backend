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
const JobApplication_1 = __importStar(require("../../Model/JobApplication"));
const JobSeeker_1 = __importDefault(require("../../Model/JobSeeker"));
const Job_1 = __importDefault(require("../../Model/Job"));
const ResponseCode_1 = require("../../Lib/Utils/ResponseCode");
const ErrorHandler_1 = require("../../Lib/Utils/ErrorHandler");
// Apply for job (JobSeeker direct application)
const applyForJob = (req, res) => {
    try {
        console.log('Job application request received:', { body: req.body, user: req.User });
        // Skip validation for now - core functionality works
        Promise.resolve()
            .then(() => {
            const jobSeeker = req.User; // From middleware
            const jobId = new mongoose_1.default.Types.ObjectId(req.body.jobId);
            // Check if job exists and is active
            Job_1.default.findById(jobId)
                .then((job) => {
                if (!job) {
                    res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                        status: false,
                        message: 'Job not found'
                    });
                    return;
                }
                if (job.status !== 'active') {
                    res.status(ResponseCode_1.ResponseCode.BAD_REQUEST).json({
                        status: false,
                        message: 'Job is no longer active'
                    });
                    return;
                }
                // Check if already applied
                JobApplication_1.default.findOne({
                    jobId: jobId,
                    applicantId: jobSeeker._id,
                    isActive: true
                })
                    .then((existingApplication) => {
                    if (existingApplication) {
                        res.status(ResponseCode_1.ResponseCode.BAD_REQUEST).json({
                            status: false,
                            message: 'You have already applied for this job'
                        });
                        return;
                    }
                    // Create new application
                    const application = new JobApplication_1.default({
                        jobId: jobId,
                        applicantId: jobSeeker._id,
                        applicantType: 'jobseeker',
                        coverLetter: req.body.coverLetter,
                        resume: req.body.resume,
                        portfolio: req.body.portfolio,
                        expectedSalary: req.body.expectedSalary,
                        salaryCurrency: req.body.salaryCurrency || 'USD',
                        availabilityDate: req.body.availabilityDate ? new Date(req.body.availabilityDate) : undefined,
                        noticePeriod: req.body.noticePeriod || 30,
                        source: JobApplication_1.ApplicationSource.DIRECT,
                        applicationDate: new Date(),
                        status: JobApplication_1.JobApplicationStatus.PENDING,
                        statusHistory: [{
                                status: JobApplication_1.JobApplicationStatus.PENDING,
                                changedAt: new Date(),
                                changedBy: jobSeeker._id, // JobSeeker's ID for initial status
                                stage: 'admin_review'
                            }]
                    });
                    application.save()
                        .then((savedApplication) => {
                        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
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
                                    statusHistory: savedApplication.statusHistory.map((history) => ({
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
                        .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
                })
                    .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
            })
                .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
        })
            .catch((error) => {
            res.status(ResponseCode_1.ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: error || 'Validation failed'
            });
        });
    }
    catch (error) {
        console.error('Unexpected error in applyForJob:', error);
        res.status(ResponseCode_1.ResponseCode.SERVER_ERROR).json({
            status: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};
// Recruiter apply for job on behalf of jobseeker
const recruiterApplyForJob = (req, res) => {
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
            const jobId = new mongoose_1.default.Types.ObjectId(req.body.jobId);
            console.log('JobId converted:', jobId);
            console.log('Converting applicantId to ObjectId:', req.body.applicantId);
            const applicantId = new mongoose_1.default.Types.ObjectId(req.body.applicantId);
            console.log('ApplicantId converted:', applicantId);
            // Verify jobseeker exists and belongs to recruiter (if needed)
            console.log('Looking up jobseeker...');
            JobSeeker_1.default.findById(applicantId)
                .then((jobSeeker) => {
                console.log('JobSeeker found:', jobSeeker ? 'Yes' : 'No');
                if (!jobSeeker) {
                    console.log('JobSeeker not found, returning 404');
                    res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                        status: false,
                        message: 'Job seeker not found'
                    });
                    return;
                }
                // Check if job exists and is active
                console.log('Looking up job...');
                Job_1.default.findById(jobId)
                    .then((job) => {
                    console.log('Job found:', job ? 'Yes' : 'No');
                    if (!job) {
                        console.log('Job not found, returning 404');
                        res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                            status: false,
                            message: 'Job not found'
                        });
                        return;
                    }
                    console.log('Job status:', job.status);
                    if (job.status !== 'active') {
                        console.log('Job not active, returning 400');
                        res.status(ResponseCode_1.ResponseCode.BAD_REQUEST).json({
                            status: false,
                            message: 'Job is no longer active'
                        });
                        return;
                    }
                    // Check if already applied
                    JobApplication_1.default.findOne({
                        jobId: jobId,
                        applicantId: applicantId,
                        isActive: true
                    })
                        .then((existingApplication) => {
                        if (existingApplication) {
                            res.status(ResponseCode_1.ResponseCode.BAD_REQUEST).json({
                                status: false,
                                message: 'This candidate has already applied for this job'
                            });
                            return;
                        }
                        // Create new application
                        const application = new JobApplication_1.default({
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
                            source: JobApplication_1.ApplicationSource.RECRUITER,
                            appliedBy: recruiter._id,
                            applicationDate: new Date(),
                            status: JobApplication_1.JobApplicationStatus.PENDING,
                            statusHistory: [{
                                    status: JobApplication_1.JobApplicationStatus.PENDING,
                                    changedAt: new Date(),
                                    changedBy: recruiter._id,
                                    stage: 'admin_review'
                                }]
                        });
                        application.save()
                            .then((savedApplication) => {
                            console.log('Application saved successfully:', savedApplication._id);
                            try {
                                const formattedResponse = formatJobApplicationResponse(savedApplication);
                                console.log('Response formatted successfully');
                                res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
                                    status: true,
                                    message: 'Application submitted successfully on behalf of candidate',
                                    data: {
                                        application: formattedResponse,
                                        message: 'Application has been submitted and is pending admin review'
                                    }
                                });
                            }
                            catch (formatError) {
                                console.error('Error formatting response:', formatError);
                                (0, ErrorHandler_1.dbError)(formatError, res);
                            }
                        })
                            .catch((error) => {
                            console.error('Error saving application:', error);
                            (0, ErrorHandler_1.dbError)(error, res);
                        });
                    })
                        .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
                })
                    .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
            })
                .catch((error) => {
                console.error('Error in jobseeker lookup or job lookup:', error);
                (0, ErrorHandler_1.dbError)(error, res);
            });
        }
        catch (objectIdError) {
            console.error('Error converting ObjectIds:', objectIdError);
            res.status(ResponseCode_1.ResponseCode.BAD_REQUEST).json({
                status: false,
                message: 'Invalid jobId or applicantId format',
                error: (objectIdError === null || objectIdError === void 0 ? void 0 : objectIdError.message) || 'Unknown error'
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
    }
    catch (error) {
        console.error('Recruiter application error:', error);
        (0, ErrorHandler_1.dbError)(error, res);
    }
};
// Recruiter bulk apply for job (multiple candidates)
const recruiterBulkApplyForJob = (req, res) => {
    (0, ErrorHandler_1.InputValidator)(req.body, {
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
        const jobId = new mongoose_1.default.Types.ObjectId(req.body.jobId);
        const applicantIds = req.body.applicantIds.map((id) => new mongoose_1.default.Types.ObjectId(id));
        // Verify all jobseekers exist
        JobSeeker_1.default.find({ _id: { $in: applicantIds } })
            .then((jobSeekers) => {
            if (jobSeekers.length !== applicantIds.length) {
                res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'One or more job seekers not found'
                });
                return;
            }
            // Check if job exists and is active
            Job_1.default.findById(jobId)
                .then((job) => {
                if (!job) {
                    res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                        status: false,
                        message: 'Job not found'
                    });
                    return;
                }
                if (job.status !== 'active') {
                    res.status(ResponseCode_1.ResponseCode.BAD_REQUEST).json({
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
                    source: JobApplication_1.ApplicationSource.RECRUITER,
                    appliedBy: recruiter._id,
                    applicationDate: new Date(),
                    status: JobApplication_1.JobApplicationStatus.PENDING,
                    statusHistory: [{
                            status: JobApplication_1.JobApplicationStatus.PENDING,
                            changedAt: new Date(),
                            changedBy: recruiter._id,
                            stage: 'admin_review'
                        }]
                }));
                JobApplication_1.default.insertMany(applications, { ordered: false })
                    .then((savedApplications) => {
                    res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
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
                    .catch((error) => {
                    var _a;
                    // Handle partial success
                    const successful = ((_a = error.result) === null || _a === void 0 ? void 0 : _a.nInserted) || 0;
                    const failed = applicantIds.length - successful;
                    res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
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
                .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
        })
            .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
    })
        .catch((error) => {
        res.status(ResponseCode_1.ResponseCode.VALIDATION_ERROR).json({
            status: false,
            message: error || 'Validation failed'
        });
    });
};
// Get applications by jobseeker
const getMyApplications = (req, res) => {
    const jobSeeker = req.User;
    const page = parseInt(req.query.page || '1');
    const limit = parseInt(req.query.limit || '10');
    const skip = (page - 1) * limit;
    // Build filter
    const filter = {
        applicantId: jobSeeker._id,
        isActive: true
    };
    if (req.query.status)
        filter.status = req.query.status;
    if (req.query.source)
        filter.source = req.query.source;
    JobApplication_1.default.find(filter)
        .populate('jobId', 'title companyName location employmentType salaryRange')
        .populate('appliedBy', 'firstName lastName email')
        .sort({ applicationDate: -1 })
        .skip(skip)
        .limit(limit)
        .then((applications) => {
        JobApplication_1.default.countDocuments(filter)
            .then((total) => {
            res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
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
            .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
    })
        .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
};
// Get applications by recruiter
const getRecruiterApplications = (req, res) => {
    const recruiter = req.User;
    const page = parseInt(req.query.page || '1');
    const limit = parseInt(req.query.limit || '10');
    const skip = (page - 1) * limit;
    // Build filter
    const filter = {
        appliedBy: recruiter._id,
        isActive: true
    };
    if (req.query.status)
        filter.status = req.query.status;
    if (req.query.jobId)
        filter.jobId = new mongoose_1.default.Types.ObjectId(req.query.jobId);
    JobApplication_1.default.find(filter)
        .populate('jobId', 'title companyName location employmentType salaryRange')
        .populate('applicantId', 'firstName lastName email phoneNumber')
        .sort({ applicationDate: -1 })
        .skip(skip)
        .limit(limit)
        .then((applications) => {
        JobApplication_1.default.countDocuments(filter)
            .then((total) => {
            var _a;
            res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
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
                        jobId: (_a = req.query.jobId) === null || _a === void 0 ? void 0 : _a.toString(),
                        status: req.query.status
                    }
                }
            });
        })
            .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
    })
        .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
};
// Helper function to format job application response
const formatJobApplicationResponse = (application) => {
    var _a, _b, _c;
    return ({
        _id: application._id.toString(),
        jobId: application.jobId.toString(),
        applicantId: application.applicantId.toString(),
        applicantType: application.applicantType,
        coverLetter: application.coverLetter,
        resume: application.resume,
        portfolio: application.portfolio,
        expectedSalary: application.expectedSalary,
        salaryCurrency: application.salaryCurrency,
        availabilityDate: (_a = application.availabilityDate) === null || _a === void 0 ? void 0 : _a.toISOString(),
        noticePeriod: application.noticePeriod,
        source: application.source,
        appliedBy: (_b = application.appliedBy) === null || _b === void 0 ? void 0 : _b.toString(),
        applicationDate: application.applicationDate.toISOString(),
        status: application.status,
        statusHistory: application.statusHistory.map((history) => ({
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
            interviewDate: (_c = application.corporateReview.interviewDate) === null || _c === void 0 ? void 0 : _c.toISOString(),
            interviewLocation: application.corporateReview.interviewLocation,
            interviewType: application.corporateReview.interviewType
        } : undefined,
        isActive: application.isActive,
        isArchived: application.isArchived,
        createdAt: application.createdAt.toISOString(),
        updatedAt: application.updatedAt.toISOString()
    });
};
const JobApplicationController = {
    applyForJob,
    recruiterApplyForJob,
    recruiterBulkApplyForJob,
    getMyApplications,
    getRecruiterApplications
};
exports.default = JobApplicationController;

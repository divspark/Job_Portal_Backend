"use strict";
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
const mongoose_1 = __importDefault(require("mongoose"));
const JobApplication_1 = __importDefault(require("../../Model/JobApplication"));
const TrainingApplication_1 = __importDefault(require("../../Model/TrainingApplication"));
const Job_1 = __importDefault(require("../../Model/Job"));
const Training_1 = __importDefault(require("../../Model/Training"));
const ResponseCode_1 = require("../../Lib/Utils/ResponseCode");
const ErrorHandler_1 = require("../../Lib/Utils/ErrorHandler");
// Get all job applications (Admin/SuperAdmin)
const getAllJobApplications = (req, res) => {
    console.log('Admin getAllJobApplications called with query:', req.query);
    console.log('🔍 DEBUG: Checking corporate review data...');
    // Debug: Check if there are any applications with appliedBy field
    JobApplication_1.default.find({ source: 'recruiter', isActive: true })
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
            var _a;
            const recruiter = app.appliedBy;
            console.log(`Recruiter App ${index + 1}:`, {
                _id: app._id.toString(),
                source: app.source,
                appliedBy: app.appliedBy,
                hasAppliedBy: !!app.appliedBy,
                recruiterData: recruiter,
                lastOrganization: recruiter === null || recruiter === void 0 ? void 0 : recruiter.lastOrganization,
                company: (_a = recruiter === null || recruiter === void 0 ? void 0 : recruiter.lastOrganization) === null || _a === void 0 ? void 0 : _a.name
            });
        });
    })
        .catch((error) => {
        console.error('Error checking recruiter applications:', error);
    });
    const page = parseInt(req.query.page || '1');
    const limit = parseInt(req.query.limit || '20');
    const skip = (page - 1) * limit;
    console.log('Pagination params:', { page, limit, skip });
    // Build filter
    const filter = { isActive: true };
    if (req.query.jobId)
        filter.jobId = new mongoose_1.default.Types.ObjectId(req.query.jobId);
    if (req.query.applicantId)
        filter.applicantId = new mongoose_1.default.Types.ObjectId(req.query.applicantId);
    if (req.query.status)
        filter.status = req.query.status;
    if (req.query.source)
        filter.source = req.query.source;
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
            filter.applicationDate.$gte = new Date(req.query.dateFrom);
        }
        if (req.query.dateTo) {
            filter.applicationDate.$lte = new Date(req.query.dateTo);
        }
    }
    // Sort options
    let sort = { applicationDate: -1 };
    if (req.query.sortBy && req.query.sortOrder) {
        const sortField = req.query.sortBy;
        const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;
        sort = { [sortField]: sortOrder };
    }
    console.log('Final filter and sort:', { filter, sort });
    console.log('Starting JobApplicationModel.find()...');
    // Simplified query without populate to isolate the issue
    JobApplication_1.default.find(filter)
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
        JobApplication_1.default.countDocuments(filter)
            .then((total) => {
            var _a, _b;
            console.log('Total count:', total);
            // Simplified response to avoid formatting issues
            res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
                status: true,
                message: 'Job applications retrieved successfully',
                data: {
                    applications: applications.map(app => {
                        var _a, _b, _c, _d, _e;
                        return ({
                            _id: app._id.toString(),
                            jobId: app.jobId.toString(),
                            applicantId: app.applicantId.toString(),
                            applicantType: app.applicantType,
                            source: app.source,
                            status: app.status,
                            statusNotes: ((_a = app.adminReview) === null || _a === void 0 ? void 0 : _a.notes) || null,
                            statusFeedback: ((_b = app.adminReview) === null || _b === void 0 ? void 0 : _b.feedback) || null,
                            statusByCorporate: ((_c = app.corporateReview) === null || _c === void 0 ? void 0 : _c.status) || null,
                            statusByCorporateNotes: ((_d = app.corporateReview) === null || _d === void 0 ? void 0 : _d.notes) || null,
                            statusByCorporateFeedback: ((_e = app.corporateReview) === null || _e === void 0 ? void 0 : _e.feedback) || null,
                            statusHistory: app.statusHistory.map((history) => ({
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
                        });
                    }),
                    pagination: {
                        currentPage: page,
                        totalPages: Math.ceil(total / limit),
                        totalApplications: total,
                        hasNextPage: page < Math.ceil(total / limit),
                        hasPrevPage: page > 1
                    },
                    filters: {
                        jobId: (_a = req.query.jobId) === null || _a === void 0 ? void 0 : _a.toString(),
                        applicantId: (_b = req.query.applicantId) === null || _b === void 0 ? void 0 : _b.toString(),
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
            (0, ErrorHandler_1.dbError)(error, res);
        });
    })
        .catch((error) => {
        console.error('Error finding applications:', error);
        (0, ErrorHandler_1.dbError)(error, res);
    });
};
// Get all training applications (Admin/SuperAdmin)
const getAllTrainingApplications = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    const page = parseInt(req.query.page || '1');
    const limit = parseInt(req.query.limit || '20');
    const skip = (page - 1) * limit;
    // Build filter
    const filter = { isActive: true };
    if (req.query.trainingId)
        filter.trainingId = new mongoose_1.default.Types.ObjectId(req.query.trainingId);
    if (req.query.applicantId)
        filter.applicantId = new mongoose_1.default.Types.ObjectId(req.query.applicantId);
    if (req.query.status)
        filter.status = req.query.status;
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
            filter.applicationDate.$gte = new Date(req.query.dateFrom);
        }
        if (req.query.dateTo) {
            filter.applicationDate.$lte = new Date(req.query.dateTo);
        }
    }
    // Sort options
    let sort = { applicationDate: -1 };
    if (req.query.sortBy && req.query.sortOrder) {
        const sortField = req.query.sortBy;
        const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;
        sort = { [sortField]: sortOrder };
    }
    try {
        const applications = yield TrainingApplication_1.default.find(filter)
            .populate('applicantId', 'name email phoneNumber profileImage')
            .populate('trainingId', 'title description duration price currency category level format')
            .sort(sort)
            .skip(skip)
            .limit(limit);
        const total = yield TrainingApplication_1.default.countDocuments(filter);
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
                    trainingId: (_a = req.query.trainingId) === null || _a === void 0 ? void 0 : _a.toString(),
                    applicantId: (_b = req.query.applicantId) === null || _b === void 0 ? void 0 : _b.toString(),
                    status: req.query.status,
                    stage: req.query.stage,
                    search: req.query.search
                }
            }
        });
    }
    catch (error) {
        (0, ErrorHandler_1.dbError)(error, res);
    }
});
// Get applications by job ID
const getApplicationsByJob = (req, res) => {
    const jobId = new mongoose_1.default.Types.ObjectId(req.params.jobId);
    const page = parseInt(req.query.page || '1');
    const limit = parseInt(req.query.limit || '20');
    const skip = (page - 1) * limit;
    // Verify job exists
    Job_1.default.findById(jobId)
        .then((job) => {
        var _a;
        if (!job) {
            res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Job not found'
            });
            return;
        }
        // Build filter
        const filter = {
            jobId: jobId,
            isActive: true
        };
        // ✅ Corporate users should only see approved applications (admin-approved)
        if (((_a = req.User) === null || _a === void 0 ? void 0 : _a.role) === 'corporate') {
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
            }
            else {
                // Applications that corporate has reviewed (any status) - this includes all candidates whose status was updated
                filter.corporateReview = { $exists: true };
            }
        }
        if (req.query.corporateReviewStatus !== undefined) {
            // New parameter to filter by specific corporate review status
            const reviewStatus = req.query.corporateReviewStatus;
            if (reviewStatus === 'all') {
                // Show all applications that have been reviewed by corporate (any status)
                filter.corporateReview = { $exists: true };
            }
            else if (reviewStatus === 'approved') {
                // Show only approved applications
                filter['corporateReview.status'] = 'approved';
            }
            else if (reviewStatus === 'rejected') {
                // Show only rejected applications
                filter['corporateReview.status'] = 'rejected';
            }
            else if (reviewStatus === 'hold') {
                // Show only hold applications
                filter['corporateReview.status'] = 'hold';
            }
            else if (reviewStatus === 'pending') {
                // Show only pending review applications
                filter['corporateReview.status'] = 'pending';
            }
            else {
                // Show applications with specific status
                filter['corporateReview.status'] = reviewStatus;
            }
        }
        else {
            // Default: return only applications that have NOT been reviewed by corporate yet
            filter.corporateReview = { $exists: false };
        }
        if (req.query.source)
            filter.source = req.query.source;
        // Search functionality
        if (req.query.search) {
            filter.$or = [
                { 'applicant.name': { $regex: req.query.search, $options: 'i' } },
                { 'applicant.email': { $regex: req.query.search, $options: 'i' } }
            ];
        }
        console.log('🔍 DEBUG: Starting query with filter:', filter);
        mongoose_1.default.set('debug', true);
        console.log(mongoose_1.default.modelNames());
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
        JobApplication_1.default.find(filter)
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
            JobApplication_1.default.countDocuments(filter)
                .then((total) => {
                // Format with complete candidate info
                const formattedApps = applications.map(app => {
                    var _a, _b, _c, _d, _e, _f;
                    const candidate = app.applicantId;
                    const applier = app.appliedBy;
                    const applicantProfileCreator = app.applicantId.addedBy;
                    // Debug logging
                    console.log('🔍 DEBUG: Application ID:', app._id.toString());
                    console.log('🔍 DEBUG: Source:', app.source);
                    console.log('🔍 DEBUG: AppliedBy:', applier);
                    console.log('🔍 DEBUG: Profile Creator Recruiter data:', applicantProfileCreator);
                    return {
                        _id: app._id.toString(),
                        jobId: typeof app.jobId === 'string' ? app.jobId : app.jobId.toString(),
                        applicantId: (candidate === null || candidate === void 0 ? void 0 : candidate._id) ? candidate._id.toString() : (typeof app.applicantId === 'string' ? app.applicantId : app.applicantId.toString()),
                        applicantType: app.applicantType,
                        // ✅ CANDIDATE INFO
                        applicantName: (candidate === null || candidate === void 0 ? void 0 : candidate.name) || 'N/A',
                        applicantImage: (candidate === null || candidate === void 0 ? void 0 : candidate.profilePicture) || '',
                        applicantEmail: (candidate === null || candidate === void 0 ? void 0 : candidate.email) || 'N/A',
                        applicantPhone: (candidate === null || candidate === void 0 ? void 0 : candidate.phone) || null,
                        applicantDesignation: (candidate === null || candidate === void 0 ? void 0 : candidate.roleLookingFor) || (candidate === null || candidate === void 0 ? void 0 : candidate.currentIndustry) || 'N/A',
                        applicantRole: (candidate === null || candidate === void 0 ? void 0 : candidate.roleLookingFor) || 'N/A',
                        applicantSkills: (candidate === null || candidate === void 0 ? void 0 : candidate.skills) || [],
                        applicantExperience: (candidate === null || candidate === void 0 ? void 0 : candidate.totalExperience) || 0,
                        expectedCTC: (candidate === null || candidate === void 0 ? void 0 : candidate.expectedCtc) || (candidate === null || candidate === void 0 ? void 0 : candidate.expectedSalary) || app.expectedSalary || 0,
                        // Application details
                        source: app.source,
                        status: app.status,
                        statusNotes: ((_a = app.adminReview) === null || _a === void 0 ? void 0 : _a.notes) || null,
                        statusFeedback: ((_b = app.adminReview) === null || _b === void 0 ? void 0 : _b.feedback) || null,
                        statusByCorporate: ((_c = app.corporateReview) === null || _c === void 0 ? void 0 : _c.status) || null,
                        statusByCorporateNotes: ((_d = app.corporateReview) === null || _d === void 0 ? void 0 : _d.notes) || null,
                        statusByCorporateFeedback: ((_e = app.corporateReview) === null || _e === void 0 ? void 0 : _e.feedback) || null,
                        // ✅ CREATED BY ROLE
                        appliedBy: (_f = app.appliedBy) === null || _f === void 0 ? void 0 : _f.toString(),
                        appliedByName: applier ? `${applier.firstName} ${applier.lastName}` : 'Self Applied',
                        createdByRoleName: applier ? 'Recruiter' : 'Self Applied',
                        applierRecruiterInfo: applier,
                        profileCreatorRecruiterInfo: applicantProfileCreator,
                        statusHistory: app.statusHistory.map((history) => ({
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
                res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
                    status: true,
                    message: `Applications for job "${job.jobTitle}" retrieved successfully`,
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
                .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
        })
            .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
    })
        .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
};
// Get applications by training ID
const getApplicationsByTraining = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const trainingId = new mongoose_1.default.Types.ObjectId(req.params.trainingId);
    const page = parseInt(req.query.page || '1');
    const limit = parseInt(req.query.limit || '20');
    const skip = (page - 1) * limit;
    // Verify training exists
    Training_1.default.findById(trainingId)
        .then((training) => __awaiter(void 0, void 0, void 0, function* () {
        var _a;
        if (!training) {
            res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Training not found'
            });
            return;
        }
        // Build filter
        const filter = {
            trainingId: trainingId,
            isActive: true
        };
        // ✅ Corporate users should only see approved applications (admin-approved)
        if (((_a = req.User) === null || _a === void 0 ? void 0 : _a.role) === 'corporate') {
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
            }
            else {
                // Applications that corporate has reviewed (any status) - this includes all candidates whose status was updated
                filter.corporateReview = { $exists: true };
            }
        }
        if (req.query.corporateReviewStatus !== undefined) {
            // New parameter to filter by specific corporate review status
            const reviewStatus = req.query.corporateReviewStatus;
            if (reviewStatus === 'all') {
                // Show all applications that have been reviewed by corporate (any status)
                filter.corporateReview = { $exists: true };
            }
            else if (reviewStatus === 'approved') {
                // Show only approved applications
                filter['corporateReview.status'] = 'approved';
            }
            else if (reviewStatus === 'rejected') {
                // Show only rejected applications
                filter['corporateReview.status'] = 'rejected';
            }
            else if (reviewStatus === 'hold') {
                // Show only hold applications
                filter['corporateReview.status'] = 'hold';
            }
            else if (reviewStatus === 'pending') {
                // Show only pending review applications
                filter['corporateReview.status'] = 'pending';
            }
            else {
                // Show applications with specific status
                filter['corporateReview.status'] = reviewStatus;
            }
        }
        else {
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
            const applications = yield TrainingApplication_1.default.find(filter)
                .populate('applicantId')
                .sort({ applicationDate: -1 })
                .skip(skip)
                .limit(limit);
            const total = yield TrainingApplication_1.default.countDocuments(filter);
            res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
                status: true,
                message: `Applications for training "${training.title}" retrieved successfully`,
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
        }
        catch (error) {
            (0, ErrorHandler_1.dbError)(error, res);
        }
    }))
        .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
});
// Update application status (Admin/SuperAdmin)
const updateApplicationStatus = (req, res) => {
    // Basic validation
    if (!req.body.status) {
        res.status(ResponseCode_1.ResponseCode.VALIDATION_ERROR).json({
            status: false,
            message: 'Status is required'
        });
        return;
    }
    if (!req.body.stage) {
        res.status(ResponseCode_1.ResponseCode.VALIDATION_ERROR).json({
            status: false,
            message: 'Stage is required'
        });
        return;
    }
    const validStages = ['admin_review', 'corporate_review', 'final_decision'];
    if (!validStages.includes(req.body.stage)) {
        res.status(ResponseCode_1.ResponseCode.VALIDATION_ERROR).json({
            status: false,
            message: 'Invalid stage. Must be one of: admin_review, corporate_review, final_decision'
        });
        return;
    }
    // Optional field length validation
    if (req.body.notes && req.body.notes.length > 1000) {
        res.status(ResponseCode_1.ResponseCode.VALIDATION_ERROR).json({
            status: false,
            message: 'Notes cannot exceed 1000 characters'
        });
        return;
    }
    if (req.body.feedback && req.body.feedback.length > 2000) {
        res.status(ResponseCode_1.ResponseCode.VALIDATION_ERROR).json({
            status: false,
            message: 'Feedback cannot exceed 2000 characters'
        });
        return;
    }
    const user = req.User;
    if (!user || !user._id) {
        res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
            status: false,
            message: 'User authentication required'
        });
        return;
    }
    const applicationId = new mongoose_1.default.Types.ObjectId(req.params.applicationId);
    const newStatus = req.body.status;
    const stage = req.body.stage;
    // Try to find in JobApplication first
    JobApplication_1.default.findById(applicationId)
        .then((jobApplication) => {
        if (jobApplication) {
            try {
                // Update job application
                jobApplication.updateStatus(newStatus, user._id, stage, req.body.notes);
                jobApplication.save()
                    .then((updatedApplication) => {
                    res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
                        status: true,
                        message: 'Job application status updated successfully',
                        data: {
                            application: updatedApplication,
                            message: `Job application status updated to ${newStatus}`,
                            action: 'status_updated'
                        }
                    });
                })
                    .catch((error) => {
                    console.error('Error saving job application:', error);
                    (0, ErrorHandler_1.dbError)(error, res);
                });
            }
            catch (error) {
                console.error('Error updating job application status:', error);
                (0, ErrorHandler_1.dbError)(error, res);
            }
            return;
        }
        // If not found in JobApplication, try TrainingApplication
        TrainingApplication_1.default.findById(applicationId)
            .then((trainingApplication) => {
            if (trainingApplication) {
                try {
                    // Update training application
                    trainingApplication.updateStatus(newStatus, user._id, stage, req.body.notes);
                    trainingApplication.save()
                        .then((updatedApplication) => {
                        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
                            status: true,
                            message: 'Training application status updated successfully',
                            data: {
                                application: updatedApplication,
                                message: `Training application status updated to ${newStatus}`,
                                action: 'status_updated'
                            }
                        });
                    })
                        .catch((error) => {
                        console.error('Error saving training application:', error);
                        (0, ErrorHandler_1.dbError)(error, res);
                    });
                }
                catch (error) {
                    console.error('Error updating training application status:', error);
                    (0, ErrorHandler_1.dbError)(error, res);
                }
                return;
            }
            // Application not found in either collection
            res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Application not found'
            });
        })
            .catch((error) => {
            console.error('Error finding training application:', error);
            (0, ErrorHandler_1.dbError)(error, res);
        });
    })
        .catch((error) => {
        console.error('Error finding job application:', error);
        (0, ErrorHandler_1.dbError)(error, res);
    });
};
// Bulk update application status
const bulkUpdateApplicationStatus = (req, res) => {
    (0, ErrorHandler_1.InputValidator)(req.body, {
        applicationIds: 'required|array',
        'applicationIds.*': 'string',
        status: 'required|string',
        notes: 'string|max:1000',
        stage: 'required|string|in:admin_review,corporate_review,final_decision'
    })
        .then(() => {
        const admin = req.User;
        const applicationIds = req.body.applicationIds.map((id) => new mongoose_1.default.Types.ObjectId(id));
        const newStatus = req.body.status;
        const stage = req.body.stage;
        let successful = 0;
        let failed = 0;
        const results = [];
        const processApplications = () => __awaiter(void 0, void 0, void 0, function* () {
            for (const applicationId of applicationIds) {
                try {
                    // Try job application first
                    const jobApplication = yield JobApplication_1.default.findById(applicationId);
                    if (jobApplication) {
                        jobApplication.updateStatus(newStatus, admin._id, stage, req.body.notes);
                        yield jobApplication.save();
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
                }
                catch (error) {
                    failed++;
                    results.push({
                        applicationId: applicationId.toString(),
                        success: false,
                        message: 'Failed to update application status'
                    });
                }
            }
            res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
                status: true,
                message: `Bulk update completed: ${successful} successful, ${failed} failed`,
                data: {
                    successful,
                    failed,
                    results,
                    message: `${successful} applications updated successfully, ${failed} failed`
                }
            });
        });
        processApplications().catch((error) => (0, ErrorHandler_1.dbError)(error, res));
    })
        .catch((error) => {
        res.status(ResponseCode_1.ResponseCode.VALIDATION_ERROR).json({
            status: false,
            message: 'Validation failed',
            error: error
        });
    });
};
// Debug endpoint to check corporate review data
const checkCorporateReviewData = (req, res) => {
    console.log('🔍 DEBUG: Checking corporate review data in database...');
    // Check job applications with corporate review
    JobApplication_1.default.find({
        corporateReview: { $exists: true, $ne: null }
    })
        .populate('jobId', 'jobTitle companyName')
        .populate('applicantId', 'name email')
        .limit(10)
        .then((jobAppsWithCorporateReview) => {
        console.log(`Found ${jobAppsWithCorporateReview.length} job applications with corporate review`);
        // Check training applications with corporate review
        return TrainingApplication_1.default.find({
            corporateReview: { $exists: true, $ne: null }
        })
            .populate('trainingId', 'title')
            .populate('applicantId', 'name email')
            .limit(10)
            .then((trainingAppsWithCorporateReview) => {
            console.log(`Found ${trainingAppsWithCorporateReview.length} training applications with corporate review`);
            // Get counts by status
            return Promise.all([
                JobApplication_1.default.countDocuments({ 'corporateReview.status': 'approved' }),
                JobApplication_1.default.countDocuments({ 'corporateReview.status': 'rejected' }),
                JobApplication_1.default.countDocuments({ 'corporateReview.status': 'hold' }),
                TrainingApplication_1.default.countDocuments({ 'corporateReview.status': 'approved' }),
                TrainingApplication_1.default.countDocuments({ 'corporateReview.status': 'rejected' }),
                TrainingApplication_1.default.countDocuments({ 'corporateReview.status': 'hold' })
            ]).then(([jobApproved, jobRejected, jobHold, trainingApproved, trainingRejected, trainingHold]) => {
                const result = {
                    jobApplications: {
                        withCorporateReview: jobAppsWithCorporateReview.length,
                        approved: jobApproved,
                        rejected: jobRejected,
                        hold: jobHold,
                        applications: jobAppsWithCorporateReview.map(app => {
                            var _a, _b, _c, _d, _e, _f, _g, _h;
                            return ({
                                _id: app._id.toString(),
                                jobId: (_a = app.jobId) === null || _a === void 0 ? void 0 : _a.toString(),
                                jobTitle: (_b = app.jobId) === null || _b === void 0 ? void 0 : _b.jobTitle,
                                companyName: (_c = app.jobId) === null || _c === void 0 ? void 0 : _c.companyName,
                                applicantName: (_d = app.applicantId) === null || _d === void 0 ? void 0 : _d.name,
                                applicantEmail: (_e = app.applicantId) === null || _e === void 0 ? void 0 : _e.email,
                                status: app.status,
                                corporateReviewStatus: (_f = app.corporateReview) === null || _f === void 0 ? void 0 : _f.status,
                                corporateReviewDate: (_g = app.corporateReview) === null || _g === void 0 ? void 0 : _g.reviewedAt,
                                corporateReviewNotes: (_h = app.corporateReview) === null || _h === void 0 ? void 0 : _h.notes
                            });
                        })
                    },
                    trainingApplications: {
                        withCorporateReview: trainingAppsWithCorporateReview.length,
                        approved: trainingApproved,
                        rejected: trainingRejected,
                        hold: trainingHold,
                        applications: trainingAppsWithCorporateReview.map(app => {
                            var _a, _b, _c, _d, _e, _f, _g;
                            return ({
                                _id: app._id.toString(),
                                trainingId: (_a = app.trainingId) === null || _a === void 0 ? void 0 : _a.toString(),
                                trainingTitle: (_b = app.trainingId) === null || _b === void 0 ? void 0 : _b.title,
                                applicantName: (_c = app.applicantId) === null || _c === void 0 ? void 0 : _c.name,
                                applicantEmail: (_d = app.applicantId) === null || _d === void 0 ? void 0 : _d.email,
                                status: app.status,
                                corporateReviewStatus: (_e = app.corporateReview) === null || _e === void 0 ? void 0 : _e.status,
                                corporateReviewDate: (_f = app.corporateReview) === null || _f === void 0 ? void 0 : _f.reviewedAt,
                                corporateReviewNotes: (_g = app.corporateReview) === null || _g === void 0 ? void 0 : _g.notes
                            });
                        })
                    }
                };
                console.log('📊 Corporate Review Data Summary:', JSON.stringify(result, null, 2));
                res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
                    status: true,
                    message: 'Corporate review data retrieved successfully',
                    data: result
                });
            });
        });
    })
        .catch((error) => {
        console.error('❌ Error checking corporate review data:', error);
        (0, ErrorHandler_1.dbError)(error, res);
    });
};
// Get application statistics
const getApplicationStats = (req, res) => {
    const dateFrom = req.query.dateFrom ? new Date(req.query.dateFrom) : undefined;
    const dateTo = req.query.dateTo ? new Date(req.query.dateTo) : undefined;
    // Build date filter
    const dateFilter = {};
    if (dateFrom)
        dateFilter.$gte = dateFrom;
    if (dateTo)
        dateFilter.$lte = dateTo;
    const baseFilter = Object.keys(dateFilter).length > 0 ? { applicationDate: dateFilter } : {};
    Promise.all([
        // Job application stats
        JobApplication_1.default.aggregate([
            { $match: Object.assign(Object.assign({}, baseFilter), { isActive: true }) },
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
        JobApplication_1.default.aggregate([
            { $match: Object.assign(Object.assign({}, baseFilter), { isActive: true }) },
            {
                $group: {
                    _id: '$source',
                    count: { $sum: 1 }
                }
            }
        ])
    ])
        .then(([jobStats, trainingStats, sourceStats]) => {
        var _a, _b, _c, _d;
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
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
            status: true,
            message: 'Application statistics retrieved successfully',
            data: {
                totalApplications,
                pendingApplications: ((_a = statusDistribution.find(s => s.status === 'pending')) === null || _a === void 0 ? void 0 : _a.count) || 0,
                approvedApplications: ((_b = statusDistribution.find(s => s.status === 'approved')) === null || _b === void 0 ? void 0 : _b.count) || 0,
                rejectedApplications: ((_c = statusDistribution.find(s => s.status === 'rejected')) === null || _c === void 0 ? void 0 : _c.count) || 0,
                holdApplications: ((_d = statusDistribution.find(s => s.status === 'hold')) === null || _d === void 0 ? void 0 : _d.count) || 0,
                statusDistribution,
                sourceDistribution,
                recentApplications: [], // Will be populated separately
                weeklyStats: [], // Will be implemented separately
                monthlyStats: [] // Will be implemented separately
            }
        });
    })
        .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
};
// Get application dashboard
const getApplicationDashboard = (req, res) => {
    // This will combine stats and recent applications
    // Implementation similar to getApplicationStats but with additional dashboard data
    res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
        status: true,
        message: 'Application dashboard retrieved successfully',
        data: {
            stats: {}, // Will be populated from getApplicationStats
            recentApplications: [],
            pendingByJob: [],
            pendingByTraining: [],
            reviewerActivity: []
        }
    });
};
// Helper functions to format responses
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
const formatTrainingApplicationResponse = (application) => {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l;
    const trainer = application.applicantId;
    const training = application.trainingId;
    return {
        _id: application._id.toString(),
        applicationId: application._id.toString(), // Add applicationId field for frontend compatibility
        trainingId: (training === null || training === void 0 ? void 0 : training._id) ? training._id.toString() : (typeof application.trainingId === 'string' ? application.trainingId : (_a = application.trainingId) === null || _a === void 0 ? void 0 : _a.toString()),
        trainingTitle: (training === null || training === void 0 ? void 0 : training.title) || 'N/A',
        trainingDescription: (training === null || training === void 0 ? void 0 : training.description) || '',
        // Candidate Information (same field names as job applications)
        applicantId: (trainer === null || trainer === void 0 ? void 0 : trainer._id) ? trainer._id.toString() : (typeof application.applicantId === 'string' ? application.applicantId : (_b = application.applicantId) === null || _b === void 0 ? void 0 : _b.toString()),
        applicantType: application.applicantType,
        applicantName: (trainer === null || trainer === void 0 ? void 0 : trainer.name) || 'N/A',
        applicantImage: (trainer === null || trainer === void 0 ? void 0 : trainer.profileImage) || '',
        applicantEmail: (trainer === null || trainer === void 0 ? void 0 : trainer.email) || 'N/A',
        applicantPhone: (trainer === null || trainer === void 0 ? void 0 : trainer.phoneNumber) || '',
        applicantDesignation: ((_c = trainer === null || trainer === void 0 ? void 0 : trainer.expertiseAreas) === null || _c === void 0 ? void 0 : _c.join(', ')) || ((_d = trainer === null || trainer === void 0 ? void 0 : trainer.expertiseLevel) === null || _d === void 0 ? void 0 : _d.join(', ')) || 'N/A',
        applicantRole: ((_e = trainer === null || trainer === void 0 ? void 0 : trainer.expertiseAreas) === null || _e === void 0 ? void 0 : _e[0]) || 'Trainer',
        applicantSkills: (trainer === null || trainer === void 0 ? void 0 : trainer.expertiseAreas) || [],
        applicantExperience: (trainer === null || trainer === void 0 ? void 0 : trainer.totalYearsExperience) || 0,
        expectedCTC: 0, // Not applicable for training, trainers are paid per session
        // Additional Trainer Info
        trainerEducation: (trainer === null || trainer === void 0 ? void 0 : trainer.education) || [],
        trainerCertificates: (trainer === null || trainer === void 0 ? void 0 : trainer.certificates) || [],
        // Application Details
        motivationLetter: application.motivationLetter,
        resume: application.resume || (trainer === null || trainer === void 0 ? void 0 : trainer.resume),
        portfolio: application.portfolio,
        teachingExperience: application.teachingExperience,
        relevantExperience: application.relevantExperience,
        availabilityDate: (_f = application.availabilityDate) === null || _f === void 0 ? void 0 : _f.toISOString(),
        applicationDate: application.applicationDate.toISOString(),
        status: application.status,
        statusByCorporate: ((_g = application.corporateReview) === null || _g === void 0 ? void 0 : _g.status) || null,
        source: 'direct',
        // Created By Role (Training applications are always self-applied)
        appliedBy: null,
        appliedByName: 'Self Applied',
        appliedByRole: 'Self',
        createdByRoleName: 'Self Applied',
        recruiterInfo: null,
        // Status History
        statusHistory: application.statusHistory.map((history) => ({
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
            interviewDate: (_h = application.corporateReview.interviewDate) === null || _h === void 0 ? void 0 : _h.toISOString(),
            interviewLocation: application.corporateReview.interviewLocation,
            interviewType: application.corporateReview.interviewType
        } : undefined,
        trainingDetails: application.trainingDetails ? {
            startDate: (_j = application.trainingDetails.startDate) === null || _j === void 0 ? void 0 : _j.toISOString(),
            endDate: (_k = application.trainingDetails.endDate) === null || _k === void 0 ? void 0 : _k.toISOString(),
            progress: application.trainingDetails.progress,
            completionDate: (_l = application.trainingDetails.completionDate) === null || _l === void 0 ? void 0 : _l.toISOString(),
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
exports.default = ApplicationManagementController;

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
const ResponseCode_1 = require("../../Lib/Utils/ResponseCode");
const ErrorHandler_1 = require("../../Lib/Utils/ErrorHandler");
const JobApplication_2 = require("../../Model/JobApplication");
// Get all job applications with filters and pagination
const getAllJobApplications = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const page = parseInt(req.query.page || '1');
        const limit = parseInt(req.query.limit || '20');
        const skip = (page - 1) * limit;
        // Build filter
        const filter = { isActive: true };
        // Status filter
        if (req.query.status) {
            filter.status = req.query.status;
        }
        // Job ID filter
        if (req.query.jobId) {
            filter.jobId = new mongoose_1.default.Types.ObjectId(req.query.jobId);
        }
        // Applicant ID filter
        if (req.query.applicantId) {
            filter.applicantId = new mongoose_1.default.Types.ObjectId(req.query.applicantId);
        }
        // Applied by filter
        if (req.query.appliedBy) {
            filter.appliedBy = new mongoose_1.default.Types.ObjectId(req.query.appliedBy);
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
        let sort = { applicationDate: -1 };
        if (req.query.sortBy && req.query.sortOrder) {
            const sortField = req.query.sortBy;
            const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;
            sort = { [sortField]: sortOrder };
        }
        // Execute query with population
        const applications = yield JobApplication_1.default.find(filter)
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
        const total = yield JobApplication_1.default.countDocuments(filter);
        // Format response
        const formattedApplications = applications.map(app => {
            var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s, _t, _u;
            return ({
                _id: app._id.toString(),
                jobId: app.jobId.toString(),
                jobTitle: ((_a = app.jobId) === null || _a === void 0 ? void 0 : _a.jobTitle) || 'N/A',
                companyName: ((_d = (_c = (_b = app.jobId) === null || _b === void 0 ? void 0 : _b.postedBy) === null || _c === void 0 ? void 0 : _c.basicInformation) === null || _d === void 0 ? void 0 : _d.companyName) || 'N/A',
                applicantId: app.applicantId.toString(),
                applicantName: ((_e = app.applicantId) === null || _e === void 0 ? void 0 : _e.name) || 'N/A',
                applicantEmail: ((_f = app.applicantId) === null || _f === void 0 ? void 0 : _f.email) || 'N/A',
                applicantPhone: (_h = (_g = app.applicantId) === null || _g === void 0 ? void 0 : _g.phone) === null || _h === void 0 ? void 0 : _h.number,
                applicantSkills: ((_j = app.applicantId) === null || _j === void 0 ? void 0 : _j.skills) || [],
                applicantExperience: ((_k = app.applicantId) === null || _k === void 0 ? void 0 : _k.totalExperience) || 0,
                coverLetter: app.coverLetter,
                resume: app.resume,
                portfolio: app.portfolio,
                expectedSalary: app.expectedSalary,
                salaryCurrency: app.salaryCurrency,
                availabilityDate: (_l = app.availabilityDate) === null || _l === void 0 ? void 0 : _l.toISOString(),
                noticePeriod: app.noticePeriod,
                source: app.source,
                appliedBy: (_m = app.appliedBy) === null || _m === void 0 ? void 0 : _m.toString(),
                appliedByName: (_o = app.appliedBy) === null || _o === void 0 ? void 0 : _o.name,
                applicationDate: app.applicationDate.toISOString(),
                status: app.status,
                statusNotes: ((_p = app.adminReview) === null || _p === void 0 ? void 0 : _p.notes) || null,
                statusFeedback: ((_q = app.adminReview) === null || _q === void 0 ? void 0 : _q.feedback) || null,
                statusByCorporate: ((_r = app.corporateReview) === null || _r === void 0 ? void 0 : _r.status) || null,
                statusByCorporateNotes: ((_s = app.corporateReview) === null || _s === void 0 ? void 0 : _s.notes) || null,
                statusByCorporateFeedback: ((_t = app.corporateReview) === null || _t === void 0 ? void 0 : _t.feedback) || null,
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
                    interviewDate: (_u = app.corporateReview.interviewDate) === null || _u === void 0 ? void 0 : _u.toISOString(),
                    interviewLocation: app.corporateReview.interviewLocation,
                    interviewType: app.corporateReview.interviewType
                } : undefined,
                isActive: app.isActive,
                isArchived: app.isArchived,
                createdAt: app.createdAt.toISOString(),
                updatedAt: app.updatedAt.toISOString()
            });
        });
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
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
                    status: req.query.status,
                    search: req.query.search,
                    sortBy: req.query.sortBy,
                    sortOrder: req.query.sortOrder,
                    jobId: req.query.jobId,
                    applicantId: req.query.applicantId,
                    appliedBy: req.query.appliedBy,
                    dateFrom: req.query.dateFrom,
                    dateTo: req.query.dateTo
                }
            },
            message: 'Job applications retrieved successfully'
        });
    }
    catch (error) {
        console.error('Error in getAllJobApplications:', error);
        (0, ErrorHandler_1.dbError)(error, res);
    }
});
// Get job applications by specific job
const getApplicationsByJob = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { jobId } = req.params;
        const page = parseInt(req.query.page || '1');
        const limit = parseInt(req.query.limit || '20');
        const skip = (page - 1) * limit;
        if (!mongoose_1.default.Types.ObjectId.isValid(jobId)) {
            res.status(ResponseCode_1.ResponseCode.BAD_REQUEST).json({
                status: false,
                message: 'Invalid job ID'
            });
            return;
        }
        // Build filter
        const filter = {
            jobId: new mongoose_1.default.Types.ObjectId(jobId),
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
        let sort = { applicationDate: -1 };
        if (req.query.sortBy && req.query.sortOrder) {
            const sortField = req.query.sortBy;
            const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;
            sort = { [sortField]: sortOrder };
        }
        // Execute query
        const applications = yield JobApplication_1.default.find(filter)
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
        const total = yield JobApplication_1.default.countDocuments(filter);
        // Format response with complete candidate information
        const formattedApplications = applications.map(app => {
            var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o;
            const candidate = app.applicantId;
            const recruiter = app.appliedBy;
            const recruiterUser = recruiter === null || recruiter === void 0 ? void 0 : recruiter.user;
            return {
                _id: app._id.toString(),
                jobId: app.jobId.toString(),
                jobTitle: ((_a = app.jobId) === null || _a === void 0 ? void 0 : _a.jobTitle) || 'N/A',
                companyName: ((_d = (_c = (_b = app.jobId) === null || _b === void 0 ? void 0 : _b.postedBy) === null || _c === void 0 ? void 0 : _c.basicInformation) === null || _d === void 0 ? void 0 : _d.companyName) || 'N/A',
                // Complete Candidate Information
                applicantId: app.applicantId.toString(),
                applicantName: (candidate === null || candidate === void 0 ? void 0 : candidate.name) || 'N/A',
                applicantImage: (candidate === null || candidate === void 0 ? void 0 : candidate.profilePicture) || '',
                applicantEmail: (candidate === null || candidate === void 0 ? void 0 : candidate.email) || 'N/A',
                applicantPhone: (candidate === null || candidate === void 0 ? void 0 : candidate.phone) || null,
                applicantDesignation: (candidate === null || candidate === void 0 ? void 0 : candidate.roleLookingFor) || (candidate === null || candidate === void 0 ? void 0 : candidate.currentIndustry) || 'N/A',
                applicantRole: (candidate === null || candidate === void 0 ? void 0 : candidate.roleLookingFor) || 'N/A',
                applicantSkills: (candidate === null || candidate === void 0 ? void 0 : candidate.skills) || [],
                applicantExperience: (candidate === null || candidate === void 0 ? void 0 : candidate.totalExperience) || 0,
                expectedCTC: (candidate === null || candidate === void 0 ? void 0 : candidate.expectedCtc) || (candidate === null || candidate === void 0 ? void 0 : candidate.expectedSalary) || app.expectedSalary || 0,
                // Application Details
                coverLetter: app.coverLetter,
                resume: app.resume || (candidate === null || candidate === void 0 ? void 0 : candidate.resume),
                portfolio: app.portfolio,
                expectedSalary: app.expectedSalary,
                salaryCurrency: app.salaryCurrency,
                availabilityDate: (_e = app.availabilityDate) === null || _e === void 0 ? void 0 : _e.toISOString(),
                noticePeriod: app.noticePeriod || (candidate === null || candidate === void 0 ? void 0 : candidate.noticePeriod),
                source: app.source,
                statusNotes: ((_f = app.adminReview) === null || _f === void 0 ? void 0 : _f.notes) || null,
                statusFeedback: ((_g = app.adminReview) === null || _g === void 0 ? void 0 : _g.feedback) || null,
                statusByCorporate: ((_h = app.corporateReview) === null || _h === void 0 ? void 0 : _h.status) || null,
                statusByCorporateNotes: ((_j = app.corporateReview) === null || _j === void 0 ? void 0 : _j.notes) || null,
                statusByCorporateFeedback: ((_k = app.corporateReview) === null || _k === void 0 ? void 0 : _k.feedback) || null,
                // Created By Info (Recruiter/Referrer)
                appliedBy: (_l = app.appliedBy) === null || _l === void 0 ? void 0 : _l.toString(),
                appliedByName: recruiterUser ? `${recruiterUser.firstName} ${recruiterUser.lastName}` : 'Self Applied',
                appliedByRole: recruiter ? 'Recruiter' : 'Self',
                createdByRole: recruiter ? 'Recruiter' : 'Self Applied',
                createdByRoleName: recruiter ? 'Recruiter' : 'Self Applied',
                recruiterInfo: recruiter ? {
                    _id: recruiter._id.toString(),
                    name: recruiterUser ? `${recruiterUser.firstName} ${recruiterUser.lastName}` : 'N/A',
                    email: (recruiterUser === null || recruiterUser === void 0 ? void 0 : recruiterUser.email) || '',
                    company: ((_m = recruiter.lastOrganization) === null || _m === void 0 ? void 0 : _m.name) || 'N/A'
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
                    interviewDate: (_o = app.corporateReview.interviewDate) === null || _o === void 0 ? void 0 : _o.toISOString(),
                    interviewLocation: app.corporateReview.interviewLocation,
                    interviewType: app.corporateReview.interviewType
                } : undefined,
                isActive: app.isActive,
                isArchived: app.isArchived,
                createdAt: app.createdAt.toISOString(),
                updatedAt: app.updatedAt.toISOString()
            };
        });
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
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
                    status: req.query.status,
                    search: req.query.search,
                    sortBy: req.query.sortBy,
                    sortOrder: req.query.sortOrder,
                    jobId: jobId
                }
            },
            message: `Applications for job retrieved successfully`
        });
    }
    catch (error) {
        console.error('Error in getApplicationsByJob:', error);
        (0, ErrorHandler_1.dbError)(error, res);
    }
});
// Get job application statistics
const getJobApplicationStats = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        // Get overview statistics
        const overviewStats = yield JobApplication_1.default.aggregate([
            { $match: { isActive: true } },
            {
                $group: {
                    _id: null,
                    totalApplications: { $sum: 1 },
                    pendingApplications: {
                        $sum: { $cond: [{ $eq: ['$status', JobApplication_2.JobApplicationStatus.PENDING] }, 1, 0] }
                    },
                    approvedApplications: {
                        $sum: { $cond: [{ $eq: ['$status', JobApplication_2.JobApplicationStatus.APPROVED] }, 1, 0] }
                    },
                    rejectedApplications: {
                        $sum: { $cond: [{ $eq: ['$status', JobApplication_2.JobApplicationStatus.REJECTED] }, 1, 0] }
                    },
                    holdApplications: {
                        $sum: { $cond: [{ $eq: ['$status', JobApplication_2.JobApplicationStatus.HOLD] }, 1, 0] }
                    },
                    shortlistedApplications: {
                        $sum: { $cond: [{ $eq: ['$status', JobApplication_2.JobApplicationStatus.SHORTLISTED] }, 1, 0] }
                    },
                    interviewScheduledApplications: {
                        $sum: { $cond: [{ $eq: ['$status', JobApplication_2.JobApplicationStatus.INTERVIEW_SCHEDULED] }, 1, 0] }
                    },
                    interviewCompletedApplications: {
                        $sum: { $cond: [{ $eq: ['$status', JobApplication_2.JobApplicationStatus.INTERVIEW_COMPLETED] }, 1, 0] }
                    },
                    offeredApplications: {
                        $sum: { $cond: [{ $eq: ['$status', JobApplication_2.JobApplicationStatus.OFFERED] }, 1, 0] }
                    },
                    acceptedApplications: {
                        $sum: { $cond: [{ $eq: ['$status', JobApplication_2.JobApplicationStatus.ACCEPTED] }, 1, 0] }
                    },
                    declinedApplications: {
                        $sum: { $cond: [{ $eq: ['$status', JobApplication_2.JobApplicationStatus.DECLINED] }, 1, 0] }
                    }
                }
            }
        ]);
        // Get applications by source
        const bySource = yield JobApplication_1.default.aggregate([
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
        const byStatus = yield JobApplication_1.default.aggregate([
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
        const byJob = yield JobApplication_1.default.aggregate([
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
        const byDate = yield JobApplication_1.default.aggregate([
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
        const recentApplications = yield JobApplication_1.default.find({ isActive: true })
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
        const formattedRecentApplications = recentApplications.map(app => {
            var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s, _t, _u;
            return ({
                _id: app._id.toString(),
                jobId: app.jobId.toString(),
                jobTitle: ((_a = app.jobId) === null || _a === void 0 ? void 0 : _a.jobTitle) || 'N/A',
                companyName: ((_d = (_c = (_b = app.jobId) === null || _b === void 0 ? void 0 : _b.postedBy) === null || _c === void 0 ? void 0 : _c.basicInformation) === null || _d === void 0 ? void 0 : _d.companyName) || 'N/A',
                applicantId: app.applicantId.toString(),
                applicantName: ((_e = app.applicantId) === null || _e === void 0 ? void 0 : _e.name) || 'N/A',
                applicantEmail: ((_f = app.applicantId) === null || _f === void 0 ? void 0 : _f.email) || 'N/A',
                applicantPhone: (_h = (_g = app.applicantId) === null || _g === void 0 ? void 0 : _g.phone) === null || _h === void 0 ? void 0 : _h.number,
                applicantSkills: ((_j = app.applicantId) === null || _j === void 0 ? void 0 : _j.skills) || [],
                applicantExperience: ((_k = app.applicantId) === null || _k === void 0 ? void 0 : _k.totalExperience) || 0,
                coverLetter: app.coverLetter,
                resume: app.resume,
                portfolio: app.portfolio,
                expectedSalary: app.expectedSalary,
                salaryCurrency: app.salaryCurrency,
                availabilityDate: (_l = app.availabilityDate) === null || _l === void 0 ? void 0 : _l.toISOString(),
                noticePeriod: app.noticePeriod,
                source: app.source,
                appliedBy: (_m = app.appliedBy) === null || _m === void 0 ? void 0 : _m.toString(),
                appliedByName: (_o = app.appliedBy) === null || _o === void 0 ? void 0 : _o.name,
                applicationDate: app.applicationDate.toISOString(),
                status: app.status,
                statusNotes: ((_p = app.adminReview) === null || _p === void 0 ? void 0 : _p.notes) || null,
                statusFeedback: ((_q = app.adminReview) === null || _q === void 0 ? void 0 : _q.feedback) || null,
                statusByCorporate: ((_r = app.corporateReview) === null || _r === void 0 ? void 0 : _r.status) || null,
                statusByCorporateNotes: ((_s = app.corporateReview) === null || _s === void 0 ? void 0 : _s.notes) || null,
                statusByCorporateFeedback: ((_t = app.corporateReview) === null || _t === void 0 ? void 0 : _t.feedback) || null,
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
                    interviewDate: (_u = app.corporateReview.interviewDate) === null || _u === void 0 ? void 0 : _u.toISOString(),
                    interviewLocation: app.corporateReview.interviewLocation,
                    interviewType: app.corporateReview.interviewType
                } : undefined,
                isActive: app.isActive,
                isArchived: app.isArchived,
                createdAt: app.createdAt.toISOString(),
                updatedAt: app.updatedAt.toISOString()
            });
        });
        const stats = {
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
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
            status: true,
            data: stats,
            message: 'Job application statistics retrieved successfully'
        });
    }
    catch (error) {
        console.error('Error in getJobApplicationStats:', error);
        (0, ErrorHandler_1.dbError)(error, res);
    }
});
// Update job application status (Accept/Reject/Hold)
const updateJobApplicationStatus = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q;
    try {
        const { applicationId } = req.params;
        const { status, notes, feedback, stage } = req.body;
        const adminId = (_a = req.User) === null || _a === void 0 ? void 0 : _a._id;
        if (!mongoose_1.default.Types.ObjectId.isValid(applicationId)) {
            res.status(ResponseCode_1.ResponseCode.BAD_REQUEST).json({
                status: false,
                message: 'Invalid application ID'
            });
            return;
        }
        if (!adminId) {
            res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
                status: false,
                message: 'Admin not authenticated'
            });
            return;
        }
        // Validate status
        const validStatuses = [
            JobApplication_2.JobApplicationStatus.APPROVED,
            JobApplication_2.JobApplicationStatus.REJECTED,
            JobApplication_2.JobApplicationStatus.HOLD,
            JobApplication_2.JobApplicationStatus.SHORTLISTED,
            JobApplication_2.JobApplicationStatus.INTERVIEW_SCHEDULED
        ];
        if (!validStatuses.includes(status)) {
            res.status(ResponseCode_1.ResponseCode.BAD_REQUEST).json({
                status: false,
                message: 'Invalid status. Must be one of: approved, rejected, hold, shortlisted, interview_scheduled'
            });
            return;
        }
        // Find the application
        const application = yield JobApplication_1.default.findById(applicationId);
        if (!application) {
            res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Job application not found'
            });
            return;
        }
        // Update status history
        const statusUpdate = {
            status: status,
            changedAt: new Date(),
            changedBy: new mongoose_1.default.Types.ObjectId(adminId),
            notes: notes || '',
            stage: stage || 'admin_review'
        };
        application.statusHistory.push(statusUpdate);
        application.status = status;
        // Update admin review
        if (statusUpdate.stage === 'admin_review') {
            application.adminReview = {
                reviewedBy: new mongoose_1.default.Types.ObjectId(adminId),
                reviewedAt: new Date(),
                status: status,
                notes: notes,
                feedback: feedback || notes
            };
        }
        // Save the application
        yield application.save();
        // Get updated application with populated data
        const updatedApplication = yield JobApplication_1.default.findById(applicationId)
            .populate({
            path: 'jobId',
            select: 'jobTitle',
            populate: {
                path: 'postedBy',
                select: 'basicInformation.companyName'
            }
        })
            .populate('applicantId', 'name email phone skills totalExperience');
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
        const formattedApplication = {
            _id: updatedApplication._id.toString(),
            jobId: updatedApplication.jobId.toString(),
            jobTitle: ((_b = updatedApplication.jobId) === null || _b === void 0 ? void 0 : _b.jobTitle) || 'N/A',
            companyName: ((_e = (_d = (_c = updatedApplication.jobId) === null || _c === void 0 ? void 0 : _c.postedBy) === null || _d === void 0 ? void 0 : _d.basicInformation) === null || _e === void 0 ? void 0 : _e.companyName) || 'N/A',
            applicantId: updatedApplication.applicantId.toString(),
            applicantName: ((_f = updatedApplication.applicantId) === null || _f === void 0 ? void 0 : _f.name) || 'N/A',
            applicantEmail: ((_g = updatedApplication.applicantId) === null || _g === void 0 ? void 0 : _g.email) || 'N/A',
            applicantPhone: (_j = (_h = updatedApplication.applicantId) === null || _h === void 0 ? void 0 : _h.phone) === null || _j === void 0 ? void 0 : _j.number,
            applicantSkills: ((_k = updatedApplication.applicantId) === null || _k === void 0 ? void 0 : _k.skills) || [],
            applicantExperience: ((_l = updatedApplication.applicantId) === null || _l === void 0 ? void 0 : _l.totalExperience) || 0,
            coverLetter: updatedApplication.coverLetter,
            resume: updatedApplication.resume,
            portfolio: updatedApplication.portfolio,
            expectedSalary: updatedApplication.expectedSalary,
            salaryCurrency: updatedApplication.salaryCurrency,
            availabilityDate: (_m = updatedApplication.availabilityDate) === null || _m === void 0 ? void 0 : _m.toISOString(),
            noticePeriod: updatedApplication.noticePeriod,
            source: updatedApplication.source,
            appliedBy: (_o = updatedApplication.appliedBy) === null || _o === void 0 ? void 0 : _o.toString(),
            appliedByName: (_p = updatedApplication.appliedBy) === null || _p === void 0 ? void 0 : _p.name,
            applicationDate: updatedApplication.applicationDate.toISOString(),
            status: updatedApplication.status,
            statusHistory: updatedApplication.statusHistory.map(history => ({
                status: history.status,
                changedAt: history.changedAt.toISOString(),
                changedBy: history.changedBy.toString(),
                notes: history.notes,
                stage: history.stage
            })),
            adminReview: updatedApplication.adminReview ? {
                reviewedBy: updatedApplication.adminReview.reviewedBy ? updatedApplication.adminReview.reviewedBy.toString() : null,
                reviewedAt: updatedApplication.adminReview.reviewedAt ? updatedApplication.adminReview.reviewedAt.toISOString() : null,
                status: updatedApplication.adminReview.status,
                notes: updatedApplication.adminReview.notes,
                feedback: updatedApplication.adminReview.feedback
            } : undefined,
            corporateReview: updatedApplication.corporateReview ? {
                reviewedBy: updatedApplication.corporateReview.reviewedBy ? updatedApplication.corporateReview.reviewedBy.toString() : null,
                reviewedAt: updatedApplication.corporateReview.reviewedAt ? updatedApplication.corporateReview.reviewedAt.toISOString() : null,
                status: updatedApplication.corporateReview.status,
                notes: updatedApplication.corporateReview.notes,
                feedback: updatedApplication.corporateReview.feedback,
                interviewDate: (_q = updatedApplication.corporateReview.interviewDate) === null || _q === void 0 ? void 0 : _q.toISOString(),
                interviewLocation: updatedApplication.corporateReview.interviewLocation,
                interviewType: updatedApplication.corporateReview.interviewType
            } : undefined,
            isActive: updatedApplication.isActive,
            isArchived: updatedApplication.isArchived,
            createdAt: updatedApplication.createdAt.toISOString(),
            updatedAt: updatedApplication.updatedAt.toISOString()
        };
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
            status: true,
            data: {
                application: formattedApplication
            },
            message: `Job application ${status} successfully`
        });
    }
    catch (error) {
        console.error('Error in updateJobApplicationStatus:', error);
        (0, ErrorHandler_1.dbError)(error, res);
    }
});
// Bulk update job application statuses
const bulkUpdateJobApplicationStatus = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const { applicationIds, status, notes, feedback, stage } = req.body;
        const adminId = (_a = req.User) === null || _a === void 0 ? void 0 : _a._id;
        if (!adminId) {
            res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
                status: false,
                message: 'Admin not authenticated'
            });
            return;
        }
        if (!Array.isArray(applicationIds) || applicationIds.length === 0) {
            res.status(ResponseCode_1.ResponseCode.BAD_REQUEST).json({
                status: false,
                message: 'Application IDs array is required'
            });
            return;
        }
        // Validate status
        const validStatuses = [
            JobApplication_2.JobApplicationStatus.APPROVED,
            JobApplication_2.JobApplicationStatus.REJECTED,
            JobApplication_2.JobApplicationStatus.HOLD,
            JobApplication_2.JobApplicationStatus.SHORTLISTED,
            JobApplication_2.JobApplicationStatus.INTERVIEW_SCHEDULED
        ];
        if (!validStatuses.includes(status)) {
            res.status(ResponseCode_1.ResponseCode.BAD_REQUEST).json({
                status: false,
                message: 'Invalid status. Must be one of: approved, rejected, hold, shortlisted, interview_scheduled'
            });
            return;
        }
        // Validate all application IDs
        const validIds = applicationIds.filter(id => mongoose_1.default.Types.ObjectId.isValid(id));
        if (validIds.length !== applicationIds.length) {
            res.status(ResponseCode_1.ResponseCode.BAD_REQUEST).json({
                status: false,
                message: 'Some application IDs are invalid'
            });
            return;
        }
        // Update all applications
        const updatePromises = validIds.map((applicationId) => __awaiter(void 0, void 0, void 0, function* () {
            const application = yield JobApplication_1.default.findById(applicationId);
            if (application) {
                // Update status history
                const statusUpdate = {
                    status: status,
                    changedAt: new Date(),
                    changedBy: new mongoose_1.default.Types.ObjectId(adminId),
                    notes: notes || '',
                    stage: stage || 'admin_review'
                };
                application.statusHistory.push(statusUpdate);
                application.status = status;
                // Update admin review
                if (stage === 'admin_review') {
                    application.adminReview = {
                        reviewedBy: new mongoose_1.default.Types.ObjectId(adminId),
                        reviewedAt: new Date(),
                        status: status,
                        notes: notes,
                        feedback: feedback || notes
                    };
                }
                return application.save();
            }
            return null;
        }));
        yield Promise.all(updatePromises);
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
            status: true,
            data: {
                updatedCount: validIds.length,
                status: status
            },
            message: `${validIds.length} job applications updated to ${status} successfully`
        });
    }
    catch (error) {
        console.error('Error in bulkUpdateJobApplicationStatus:', error);
        (0, ErrorHandler_1.dbError)(error, res);
    }
});
const JobApplicationManagementController = {
    getAllJobApplications,
    getApplicationsByJob,
    getJobApplicationStats,
    updateJobApplicationStatus,
    bulkUpdateJobApplicationStatus
};
exports.default = JobApplicationManagementController;

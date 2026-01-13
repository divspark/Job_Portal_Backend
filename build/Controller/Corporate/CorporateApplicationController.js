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
// Get all job applications for corporate's jobs
const getAllJobApplications = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const corporateId = (_a = req.User) === null || _a === void 0 ? void 0 : _a._id;
        const page = parseInt(req.query.page || '1');
        const limit = parseInt(req.query.limit || '20');
        const skip = (page - 1) * limit;
        // Get all jobs posted by this corporate
        const jobs = yield Job_1.default.find({ postedBy: new mongoose_1.default.Types.ObjectId(corporateId) }).select('_id');
        const jobIds = jobs.map(j => j._id);
        if (jobIds.length === 0) {
            res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
                status: true,
                message: 'No jobs found for this corporate',
                data: {
                    applications: [],
                    pagination: {
                        currentPage: page,
                        totalPages: 0,
                        totalApplications: 0,
                        hasNextPage: false,
                        hasPrevPage: false,
                        limit
                    }
                }
            });
            return;
        }
        // Build filter
        const filter = {
            jobId: { $in: jobIds },
            isActive: true
        };
        // ✅ Filter by corporate review status
        // Query Parameters:
        // - isCorporateApproved=true: Show only approved applications
        // - isCorporateApproved=false: Show all reviewed applications (approved, rejected, hold, etc.)
        // - corporateReviewStatus=all: Show all reviewed applications
        // - corporateReviewStatus=approved: Show only approved applications
        // - corporateReviewStatus=rejected: Show only rejected applications
        // - corporateReviewStatus=hold: Show only hold applications
        // - corporateReviewStatus=pending: Show only pending review applications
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
        else if (req.query.corporateReviewStatus !== undefined) {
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
            // Default: return all applications that have been reviewed by corporate (any status)
            filter.corporateReview = { $exists: true };
        }
        // Additional filters
        if (req.query.search) {
            filter.$and = filter.$and || [];
            filter.$and.push({
                $or: [
                    { 'applicant.name': { $regex: req.query.search, $options: 'i' } },
                    { 'applicant.email': { $regex: req.query.search, $options: 'i' } }
                ]
            });
        }
        // Get applications
        const applications = yield JobApplication_1.default.find(filter)
            .populate('jobId', 'jobTitle jobType workingHours workingDays officeLocation city state pincode modeOfWork experienceLevel genderPreference minimumEducation englishLevel regionalLanguageRequired preferredAgeRange twoWheelerMandatory jobDescription isWalkInInterview walkInDate walkInTime walkInAddress spocName spocNumber salaryRange salaryType status postedBy createdAt updatedAt')
            .populate('applicantId', 'name email phone profilePicture')
            .sort({ applicationDate: -1 })
            .skip(skip)
            .limit(limit);
        const total = yield JobApplication_1.default.countDocuments(filter);
        // Format applications
        const formattedApplications = applications.map(app => {
            var _a, _b, _c, _d, _e, _f, _g, _h;
            const job = app.jobId;
            const applicant = app.applicantId;
            return {
                _id: app._id.toString(),
                // Job Details
                job: {
                    _id: ((_a = job === null || job === void 0 ? void 0 : job._id) === null || _a === void 0 ? void 0 : _a.toString()) || '',
                    jobTitle: (job === null || job === void 0 ? void 0 : job.jobTitle) || 'N/A',
                    jobType: (job === null || job === void 0 ? void 0 : job.jobType) || 'N/A',
                    workingHours: (job === null || job === void 0 ? void 0 : job.workingHours) || 'N/A',
                    workingDays: (job === null || job === void 0 ? void 0 : job.workingDays) || 'N/A',
                    officeLocation: (job === null || job === void 0 ? void 0 : job.officeLocation) || 'N/A',
                    city: (job === null || job === void 0 ? void 0 : job.city) || 'N/A',
                    state: (job === null || job === void 0 ? void 0 : job.state) || 'N/A',
                    pincode: (job === null || job === void 0 ? void 0 : job.pincode) || 'N/A',
                    modeOfWork: (job === null || job === void 0 ? void 0 : job.modeOfWork) || 'N/A',
                    experienceLevel: (job === null || job === void 0 ? void 0 : job.experienceLevel) || 'N/A',
                    genderPreference: (job === null || job === void 0 ? void 0 : job.genderPreference) || 'N/A',
                    minimumEducation: (job === null || job === void 0 ? void 0 : job.minimumEducation) || 'N/A',
                    englishLevel: (job === null || job === void 0 ? void 0 : job.englishLevel) || 'N/A',
                    regionalLanguageRequired: (job === null || job === void 0 ? void 0 : job.regionalLanguageRequired) || false,
                    preferredAgeRange: (job === null || job === void 0 ? void 0 : job.preferredAgeRange) || 'N/A',
                    twoWheelerMandatory: (job === null || job === void 0 ? void 0 : job.twoWheelerMandatory) || false,
                    jobDescription: (job === null || job === void 0 ? void 0 : job.jobDescription) || 'N/A',
                    isWalkInInterview: (job === null || job === void 0 ? void 0 : job.isWalkInInterview) || false,
                    walkInDate: (job === null || job === void 0 ? void 0 : job.walkInDate) || null,
                    walkInTime: (job === null || job === void 0 ? void 0 : job.walkInTime) || 'N/A',
                    walkInAddress: (job === null || job === void 0 ? void 0 : job.walkInAddress) || 'N/A',
                    spocName: (job === null || job === void 0 ? void 0 : job.spocName) || 'N/A',
                    spocNumber: (job === null || job === void 0 ? void 0 : job.spocNumber) || 'N/A',
                    salaryRange: (job === null || job === void 0 ? void 0 : job.salaryRange) || null,
                    salaryType: (job === null || job === void 0 ? void 0 : job.salaryType) || 'N/A',
                    status: (job === null || job === void 0 ? void 0 : job.status) || 'N/A',
                    postedBy: ((_b = job === null || job === void 0 ? void 0 : job.postedBy) === null || _b === void 0 ? void 0 : _b.toString()) || '',
                    createdAt: ((_c = job === null || job === void 0 ? void 0 : job.createdAt) === null || _c === void 0 ? void 0 : _c.toISOString()) || null,
                    updatedAt: ((_d = job === null || job === void 0 ? void 0 : job.updatedAt) === null || _d === void 0 ? void 0 : _d.toISOString()) || null
                },
                // Applicant Details
                applicant: {
                    _id: ((_e = applicant === null || applicant === void 0 ? void 0 : applicant._id) === null || _e === void 0 ? void 0 : _e.toString()) || '',
                    name: (applicant === null || applicant === void 0 ? void 0 : applicant.name) || 'N/A',
                    email: (applicant === null || applicant === void 0 ? void 0 : applicant.email) || 'N/A',
                    phone: (applicant === null || applicant === void 0 ? void 0 : applicant.phone) || 'N/A',
                    profilePicture: (applicant === null || applicant === void 0 ? void 0 : applicant.profilePicture) || ''
                },
                // Application Details
                application: {
                    _id: app._id.toString(),
                    coverLetter: app.coverLetter,
                    resume: app.resume,
                    expectedSalary: app.expectedSalary,
                    applicationDate: (_f = app.applicationDate) === null || _f === void 0 ? void 0 : _f.toISOString(),
                    status: app.status,
                    corporateReview: app.corporateReview ? {
                        reviewedBy: (_g = app.corporateReview.reviewedBy) === null || _g === void 0 ? void 0 : _g.toString(),
                        reviewedAt: (_h = app.corporateReview.reviewedAt) === null || _h === void 0 ? void 0 : _h.toISOString(),
                        status: app.corporateReview.status,
                        notes: app.corporateReview.notes,
                        feedback: app.corporateReview.feedback
                    } : null
                }
            };
        });
        const totalPages = Math.ceil(total / limit);
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
            status: true,
            message: 'Job applications retrieved successfully',
            data: {
                applications: formattedApplications,
                pagination: {
                    currentPage: page,
                    totalPages,
                    totalApplications: total,
                    hasNextPage: page < totalPages,
                    hasPrevPage: page > 1,
                    limit
                }
            }
        });
    }
    catch (error) {
        console.error('Error in getAllJobApplications:', error);
        (0, ErrorHandler_1.dbError)(error, res);
    }
});
// Get all training applications for corporate's trainings
const getAllTrainingApplications = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const corporateId = (_a = req.User) === null || _a === void 0 ? void 0 : _a._id;
        const page = parseInt(req.query.page || '1');
        const limit = parseInt(req.query.limit || '20');
        const skip = (page - 1) * limit;
        // Get all trainings posted by this corporate
        const trainings = yield Training_1.default.find({ postedBy: new mongoose_1.default.Types.ObjectId(corporateId) }).select('_id');
        const trainingIds = trainings.map(t => t._id);
        if (trainingIds.length === 0) {
            res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
                status: true,
                message: 'No trainings found for this corporate',
                data: {
                    applications: [],
                    pagination: {
                        currentPage: page,
                        totalPages: 0,
                        totalApplications: 0,
                        hasNextPage: false,
                        hasPrevPage: false,
                        limit
                    }
                }
            });
            return;
        }
        // Build filter
        const filter = {
            trainingId: { $in: trainingIds },
            isActive: true,
            status: 'approved' // Default: only admin-approved applications
        };
        // ✅ Filter by corporate review status
        // Query Parameters:
        // - isCorporateApproved=true: Show only approved applications
        // - isCorporateApproved=false: Show all reviewed applications (approved, rejected, hold, etc.)
        // - corporateReviewStatus=all: Show all reviewed applications
        // - corporateReviewStatus=approved: Show only approved applications
        // - corporateReviewStatus=rejected: Show only rejected applications
        // - corporateReviewStatus=hold: Show only hold applications
        // - corporateReviewStatus=pending: Show only pending review applications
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
        else if (req.query.corporateReviewStatus !== undefined) {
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
            // Default: return all applications that have been reviewed by corporate (any status)
            filter.corporateReview = { $exists: true };
        }
        // Get applications
        const applications = yield TrainingApplication_1.default.find(filter)
            .populate('trainingId', 'title description duration startDate endDate location modeOfTraining maxParticipants prerequisites skillsCovered trainerId status postedBy createdAt updatedAt')
            .populate('applicantId', 'name email phoneNumber profileImage')
            .sort({ applicationDate: -1 })
            .skip(skip)
            .limit(limit);
        const total = yield TrainingApplication_1.default.countDocuments(filter);
        // Format applications
        const formattedApplications = applications.map(app => {
            var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l;
            const training = app.trainingId;
            const applicant = app.applicantId;
            return {
                _id: app._id.toString(),
                // Training Details
                training: {
                    _id: ((_a = training === null || training === void 0 ? void 0 : training._id) === null || _a === void 0 ? void 0 : _a.toString()) || '',
                    title: (training === null || training === void 0 ? void 0 : training.title) || 'N/A',
                    description: (training === null || training === void 0 ? void 0 : training.description) || 'N/A',
                    duration: (training === null || training === void 0 ? void 0 : training.duration) || 'N/A',
                    startDate: ((_b = training === null || training === void 0 ? void 0 : training.startDate) === null || _b === void 0 ? void 0 : _b.toISOString()) || null,
                    endDate: ((_c = training === null || training === void 0 ? void 0 : training.endDate) === null || _c === void 0 ? void 0 : _c.toISOString()) || null,
                    location: (training === null || training === void 0 ? void 0 : training.location) || 'N/A',
                    modeOfTraining: (training === null || training === void 0 ? void 0 : training.modeOfTraining) || 'N/A',
                    maxParticipants: (training === null || training === void 0 ? void 0 : training.maxParticipants) || 0,
                    prerequisites: (training === null || training === void 0 ? void 0 : training.prerequisites) || [],
                    skillsCovered: (training === null || training === void 0 ? void 0 : training.skillsCovered) || [],
                    trainerId: ((_d = training === null || training === void 0 ? void 0 : training.trainerId) === null || _d === void 0 ? void 0 : _d.toString()) || '',
                    status: (training === null || training === void 0 ? void 0 : training.status) || 'N/A',
                    postedBy: ((_e = training === null || training === void 0 ? void 0 : training.postedBy) === null || _e === void 0 ? void 0 : _e.toString()) || '',
                    createdAt: ((_f = training === null || training === void 0 ? void 0 : training.createdAt) === null || _f === void 0 ? void 0 : _f.toISOString()) || null,
                    updatedAt: ((_g = training === null || training === void 0 ? void 0 : training.updatedAt) === null || _g === void 0 ? void 0 : _g.toISOString()) || null
                },
                // Applicant Details
                applicant: {
                    _id: ((_h = applicant === null || applicant === void 0 ? void 0 : applicant._id) === null || _h === void 0 ? void 0 : _h.toString()) || '',
                    name: (applicant === null || applicant === void 0 ? void 0 : applicant.name) || 'N/A',
                    email: (applicant === null || applicant === void 0 ? void 0 : applicant.email) || 'N/A',
                    phoneNumber: (applicant === null || applicant === void 0 ? void 0 : applicant.phoneNumber) || 'N/A',
                    profileImage: (applicant === null || applicant === void 0 ? void 0 : applicant.profileImage) || ''
                },
                // Application Details
                application: {
                    _id: app._id.toString(),
                    motivationLetter: app.motivationLetter,
                    resume: app.resume,
                    teachingExperience: app.teachingExperience,
                    applicationDate: (_j = app.applicationDate) === null || _j === void 0 ? void 0 : _j.toISOString(),
                    status: app.status,
                    corporateReview: app.corporateReview ? {
                        reviewedBy: (_k = app.corporateReview.reviewedBy) === null || _k === void 0 ? void 0 : _k.toString(),
                        reviewedAt: (_l = app.corporateReview.reviewedAt) === null || _l === void 0 ? void 0 : _l.toISOString(),
                        status: app.corporateReview.status,
                        notes: app.corporateReview.notes,
                        feedback: app.corporateReview.feedback
                    } : null
                }
            };
        });
        const totalPages = Math.ceil(total / limit);
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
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
                }
            }
        });
    }
    catch (error) {
        console.error('Error in getAllTrainingApplications:', error);
        (0, ErrorHandler_1.dbError)(error, res);
    }
});
exports.default = {
    getAllJobApplications,
    getAllTrainingApplications
};

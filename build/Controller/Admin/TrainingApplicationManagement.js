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
const TrainingApplication_1 = __importDefault(require("../../Model/TrainingApplication"));
const ResponseCode_1 = require("../../Lib/Utils/ResponseCode");
const ErrorHandler_1 = require("../../Lib/Utils/ErrorHandler");
const TrainingApplication_2 = require("../../Model/TrainingApplication");
// Get all training applications with filters and pagination
const getAllTrainingApplications = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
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
        const applications = yield TrainingApplication_1.default.find(filter)
            .populate('trainingId', 'title description startDate endDate')
            .populate('applicantId', 'name email phoneNumber')
            .sort(sort)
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
                trainingId: ((_a = training === null || training === void 0 ? void 0 : training._id) === null || _a === void 0 ? void 0 : _a.toString()) || '',
                trainingTitle: (training === null || training === void 0 ? void 0 : training.title) || 'N/A',
                applicantId: ((_b = applicant === null || applicant === void 0 ? void 0 : applicant._id) === null || _b === void 0 ? void 0 : _b.toString()) || '',
                applicantName: (applicant === null || applicant === void 0 ? void 0 : applicant.name) || 'N/A',
                applicantEmail: (applicant === null || applicant === void 0 ? void 0 : applicant.email) || 'N/A',
                applicantPhone: applicant === null || applicant === void 0 ? void 0 : applicant.phoneNumber,
                motivationLetter: app.motivationLetter,
                resume: app.resume,
                portfolio: app.portfolio,
                teachingExperience: app.teachingExperience,
                relevantExperience: app.relevantExperience,
                availabilityDate: (_c = app.availabilityDate) === null || _c === void 0 ? void 0 : _c.toISOString(),
                applicationDate: ((_d = app.applicationDate) === null || _d === void 0 ? void 0 : _d.toISOString()) || new Date().toISOString(),
                status: app.status,
                statusHistory: app.statusHistory.map((sh) => {
                    var _a, _b;
                    return ({
                        status: sh.status,
                        changedAt: ((_a = sh.changedAt) === null || _a === void 0 ? void 0 : _a.toISOString()) || '',
                        changedBy: ((_b = sh.changedBy) === null || _b === void 0 ? void 0 : _b.toString()) || '',
                        notes: sh.notes,
                        stage: sh.stage
                    });
                }),
                adminReview: app.adminReview ? {
                    reviewedBy: ((_e = app.adminReview.reviewedBy) === null || _e === void 0 ? void 0 : _e.toString()) || null,
                    reviewedAt: ((_f = app.adminReview.reviewedAt) === null || _f === void 0 ? void 0 : _f.toISOString()) || null,
                    status: app.adminReview.status,
                    notes: app.adminReview.notes,
                    feedback: app.adminReview.feedback
                } : undefined,
                corporateReview: app.corporateReview ? {
                    reviewedBy: ((_g = app.corporateReview.reviewedBy) === null || _g === void 0 ? void 0 : _g.toString()) || null,
                    reviewedAt: ((_h = app.corporateReview.reviewedAt) === null || _h === void 0 ? void 0 : _h.toISOString()) || null,
                    status: app.corporateReview.status,
                    notes: app.corporateReview.notes,
                    feedback: app.corporateReview.feedback,
                    interviewDate: (_j = app.corporateReview.interviewDate) === null || _j === void 0 ? void 0 : _j.toISOString(),
                    interviewLocation: app.corporateReview.interviewLocation,
                    interviewType: app.corporateReview.interviewType
                } : undefined,
                isActive: app.isActive,
                isArchived: app.isArchived,
                createdAt: ((_k = app.createdAt) === null || _k === void 0 ? void 0 : _k.toISOString()) || new Date().toISOString(),
                updatedAt: ((_l = app.updatedAt) === null || _l === void 0 ? void 0 : _l.toISOString()) || new Date().toISOString()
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
    }
    catch (error) {
        console.error('Error in getAllTrainingApplications:', error);
        (0, ErrorHandler_1.dbError)(error, res);
    }
});
// Get training applications by specific training
const getApplicationsByTraining = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { trainingId } = req.params;
        if (!mongoose_1.default.Types.ObjectId.isValid(trainingId)) {
            res.status(ResponseCode_1.ResponseCode.BAD_REQUEST).json({
                status: false,
                message: 'Invalid training ID'
            });
            return;
        }
        const page = parseInt(req.query.page || '1');
        const limit = parseInt(req.query.limit || '20');
        const skip = (page - 1) * limit;
        const filter = {
            trainingId: new mongoose_1.default.Types.ObjectId(trainingId),
            isActive: true
        };
        if (req.query.status)
            filter.status = req.query.status;
        const applications = yield TrainingApplication_1.default.find(filter)
            .populate('trainingId', 'title description')
            .populate('applicantId', 'name email phoneNumber')
            .sort({ applicationDate: -1 })
            .skip(skip)
            .limit(limit);
        const total = yield TrainingApplication_1.default.countDocuments(filter);
        // Format applications (same as above)
        const formattedApplications = applications.map(app => {
            var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l;
            const training = app.trainingId;
            const applicant = app.applicantId;
            return {
                _id: app._id.toString(),
                trainingId: ((_a = training === null || training === void 0 ? void 0 : training._id) === null || _a === void 0 ? void 0 : _a.toString()) || '',
                trainingTitle: (training === null || training === void 0 ? void 0 : training.title) || 'N/A',
                applicantId: ((_b = applicant === null || applicant === void 0 ? void 0 : applicant._id) === null || _b === void 0 ? void 0 : _b.toString()) || '',
                applicantName: (applicant === null || applicant === void 0 ? void 0 : applicant.name) || 'N/A',
                applicantEmail: (applicant === null || applicant === void 0 ? void 0 : applicant.email) || 'N/A',
                applicantPhone: applicant === null || applicant === void 0 ? void 0 : applicant.phoneNumber,
                motivationLetter: app.motivationLetter,
                resume: app.resume,
                portfolio: app.portfolio,
                teachingExperience: app.teachingExperience,
                relevantExperience: app.relevantExperience,
                availabilityDate: (_c = app.availabilityDate) === null || _c === void 0 ? void 0 : _c.toISOString(),
                applicationDate: ((_d = app.applicationDate) === null || _d === void 0 ? void 0 : _d.toISOString()) || new Date().toISOString(),
                status: app.status,
                statusHistory: app.statusHistory.map((sh) => {
                    var _a, _b;
                    return ({
                        status: sh.status,
                        changedAt: ((_a = sh.changedAt) === null || _a === void 0 ? void 0 : _a.toISOString()) || '',
                        changedBy: ((_b = sh.changedBy) === null || _b === void 0 ? void 0 : _b.toString()) || '',
                        notes: sh.notes,
                        stage: sh.stage
                    });
                }),
                adminReview: app.adminReview ? {
                    reviewedBy: ((_e = app.adminReview.reviewedBy) === null || _e === void 0 ? void 0 : _e.toString()) || null,
                    reviewedAt: ((_f = app.adminReview.reviewedAt) === null || _f === void 0 ? void 0 : _f.toISOString()) || null,
                    status: app.adminReview.status,
                    notes: app.adminReview.notes,
                    feedback: app.adminReview.feedback
                } : undefined,
                corporateReview: app.corporateReview ? {
                    reviewedBy: ((_g = app.corporateReview.reviewedBy) === null || _g === void 0 ? void 0 : _g.toString()) || null,
                    reviewedAt: ((_h = app.corporateReview.reviewedAt) === null || _h === void 0 ? void 0 : _h.toISOString()) || null,
                    status: app.corporateReview.status,
                    notes: app.corporateReview.notes,
                    feedback: app.corporateReview.feedback,
                    interviewDate: (_j = app.corporateReview.interviewDate) === null || _j === void 0 ? void 0 : _j.toISOString(),
                    interviewLocation: app.corporateReview.interviewLocation,
                    interviewType: app.corporateReview.interviewType
                } : undefined,
                isActive: app.isActive,
                isArchived: app.isArchived,
                createdAt: ((_k = app.createdAt) === null || _k === void 0 ? void 0 : _k.toISOString()) || new Date().toISOString(),
                updatedAt: ((_l = app.updatedAt) === null || _l === void 0 ? void 0 : _l.toISOString()) || new Date().toISOString()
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
                },
                filters: {
                    trainingId,
                    status: req.query.status
                }
            }
        });
    }
    catch (error) {
        console.error('Error in getApplicationsByTraining:', error);
        (0, ErrorHandler_1.dbError)(error, res);
    }
});
// Get training application statistics
const getTrainingApplicationStats = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        // Get overview stats
        const totalApplications = yield TrainingApplication_1.default.countDocuments({ isActive: true });
        const pendingApplications = yield TrainingApplication_1.default.countDocuments({ status: TrainingApplication_2.TrainingApplicationStatus.PENDING, isActive: true });
        const approvedApplications = yield TrainingApplication_1.default.countDocuments({ status: TrainingApplication_2.TrainingApplicationStatus.APPROVED, isActive: true });
        const rejectedApplications = yield TrainingApplication_1.default.countDocuments({ status: TrainingApplication_2.TrainingApplicationStatus.REJECTED, isActive: true });
        const holdApplications = yield TrainingApplication_1.default.countDocuments({ status: TrainingApplication_2.TrainingApplicationStatus.HOLD, isActive: true });
        const shortlistedApplications = yield TrainingApplication_1.default.countDocuments({ status: TrainingApplication_2.TrainingApplicationStatus.SHORTLISTED, isActive: true });
        const enrolledApplications = yield TrainingApplication_1.default.countDocuments({ status: TrainingApplication_2.TrainingApplicationStatus.ENROLLED, isActive: true });
        const completedApplications = yield TrainingApplication_1.default.countDocuments({ status: TrainingApplication_2.TrainingApplicationStatus.COMPLETED, isActive: true });
        const droppedApplications = yield TrainingApplication_1.default.countDocuments({ status: TrainingApplication_2.TrainingApplicationStatus.DROPPED, isActive: true });
        // Get status breakdown
        const byStatus = yield TrainingApplication_1.default.aggregate([
            { $match: { isActive: true } },
            { $group: { _id: '$status', count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ]);
        // Get training breakdown
        const byTraining = yield TrainingApplication_1.default.aggregate([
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
        const byDate = yield TrainingApplication_1.default.aggregate([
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
        const recentApplications = yield TrainingApplication_1.default.find({ isActive: true })
            .populate('trainingId', 'title')
            .populate('applicantId', 'name email')
            .sort({ applicationDate: -1 })
            .limit(10);
        const formattedRecentApplications = recentApplications.map(app => {
            var _a, _b, _c, _d, _e, _f, _g, _h;
            const training = app.trainingId;
            const applicant = app.applicantId;
            return {
                _id: app._id.toString(),
                trainingId: ((_a = training === null || training === void 0 ? void 0 : training._id) === null || _a === void 0 ? void 0 : _a.toString()) || '',
                trainingTitle: (training === null || training === void 0 ? void 0 : training.title) || 'N/A',
                applicantId: ((_b = applicant === null || applicant === void 0 ? void 0 : applicant._id) === null || _b === void 0 ? void 0 : _b.toString()) || '',
                applicantName: (applicant === null || applicant === void 0 ? void 0 : applicant.name) || 'N/A',
                applicantEmail: (applicant === null || applicant === void 0 ? void 0 : applicant.email) || 'N/A',
                applicantPhone: applicant === null || applicant === void 0 ? void 0 : applicant.phoneNumber,
                motivationLetter: app.motivationLetter,
                resume: app.resume,
                portfolio: app.portfolio,
                teachingExperience: app.teachingExperience,
                relevantExperience: app.relevantExperience,
                availabilityDate: (_c = app.availabilityDate) === null || _c === void 0 ? void 0 : _c.toISOString(),
                applicationDate: ((_d = app.applicationDate) === null || _d === void 0 ? void 0 : _d.toISOString()) || new Date().toISOString(),
                status: app.status,
                statusHistory: app.statusHistory.map((sh) => {
                    var _a, _b;
                    return ({
                        status: sh.status,
                        changedAt: ((_a = sh.changedAt) === null || _a === void 0 ? void 0 : _a.toISOString()) || '',
                        changedBy: ((_b = sh.changedBy) === null || _b === void 0 ? void 0 : _b.toString()) || '',
                        notes: sh.notes,
                        stage: sh.stage
                    });
                }),
                adminReview: app.adminReview ? {
                    reviewedBy: ((_e = app.adminReview.reviewedBy) === null || _e === void 0 ? void 0 : _e.toString()) || null,
                    reviewedAt: ((_f = app.adminReview.reviewedAt) === null || _f === void 0 ? void 0 : _f.toISOString()) || null,
                    status: app.adminReview.status,
                    notes: app.adminReview.notes,
                    feedback: app.adminReview.feedback
                } : undefined,
                isActive: app.isActive,
                isArchived: app.isArchived,
                createdAt: ((_g = app.createdAt) === null || _g === void 0 ? void 0 : _g.toISOString()) || new Date().toISOString(),
                updatedAt: ((_h = app.updatedAt) === null || _h === void 0 ? void 0 : _h.toISOString()) || new Date().toISOString()
            };
        });
        const stats = {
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
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
            status: true,
            data: stats,
            message: 'Training application statistics retrieved successfully'
        });
    }
    catch (error) {
        console.error('Error in getTrainingApplicationStats:', error);
        (0, ErrorHandler_1.dbError)(error, res);
    }
});
// Update training application status
const updateTrainingApplicationStatus = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j;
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
            TrainingApplication_2.TrainingApplicationStatus.APPROVED,
            TrainingApplication_2.TrainingApplicationStatus.REJECTED,
            TrainingApplication_2.TrainingApplicationStatus.HOLD,
            TrainingApplication_2.TrainingApplicationStatus.SHORTLISTED,
            TrainingApplication_2.TrainingApplicationStatus.ENROLLED
        ];
        if (!validStatuses.includes(status)) {
            res.status(ResponseCode_1.ResponseCode.BAD_REQUEST).json({
                status: false,
                message: 'Invalid status. Must be one of: approved, rejected, hold, shortlisted, enrolled'
            });
            return;
        }
        // Find the application
        const application = yield TrainingApplication_1.default.findById(applicationId);
        if (!application) {
            res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Training application not found'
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
        if (stage === 'admin_review') {
            application.adminReview = {
                reviewedBy: new mongoose_1.default.Types.ObjectId(adminId),
                reviewedAt: new Date(),
                status: status,
                notes: notes || '',
                feedback: feedback || ''
            };
        }
        yield application.save();
        // Populate for response
        yield application.populate('trainingId', 'title description');
        yield application.populate('applicantId', 'name email phoneNumber');
        const training = application.trainingId;
        const applicant = application.applicantId;
        const formattedApplication = {
            _id: application._id.toString(),
            trainingId: ((_b = training === null || training === void 0 ? void 0 : training._id) === null || _b === void 0 ? void 0 : _b.toString()) || '',
            trainingTitle: (training === null || training === void 0 ? void 0 : training.title) || 'N/A',
            applicantId: ((_c = applicant === null || applicant === void 0 ? void 0 : applicant._id) === null || _c === void 0 ? void 0 : _c.toString()) || '',
            applicantName: (applicant === null || applicant === void 0 ? void 0 : applicant.name) || 'N/A',
            applicantEmail: (applicant === null || applicant === void 0 ? void 0 : applicant.email) || 'N/A',
            applicantPhone: applicant === null || applicant === void 0 ? void 0 : applicant.phoneNumber,
            motivationLetter: application.motivationLetter,
            resume: application.resume,
            portfolio: application.portfolio,
            teachingExperience: application.teachingExperience,
            relevantExperience: application.relevantExperience,
            availabilityDate: (_d = application.availabilityDate) === null || _d === void 0 ? void 0 : _d.toISOString(),
            applicationDate: ((_e = application.applicationDate) === null || _e === void 0 ? void 0 : _e.toISOString()) || new Date().toISOString(),
            status: application.status,
            statusHistory: application.statusHistory.map((sh) => {
                var _a, _b;
                return ({
                    status: sh.status,
                    changedAt: ((_a = sh.changedAt) === null || _a === void 0 ? void 0 : _a.toISOString()) || '',
                    changedBy: ((_b = sh.changedBy) === null || _b === void 0 ? void 0 : _b.toString()) || '',
                    notes: sh.notes,
                    stage: sh.stage
                });
            }),
            adminReview: application.adminReview ? {
                reviewedBy: ((_f = application.adminReview.reviewedBy) === null || _f === void 0 ? void 0 : _f.toString()) || null,
                reviewedAt: ((_g = application.adminReview.reviewedAt) === null || _g === void 0 ? void 0 : _g.toISOString()) || null,
                status: application.adminReview.status,
                notes: application.adminReview.notes,
                feedback: application.adminReview.feedback
            } : undefined,
            isActive: application.isActive,
            isArchived: application.isArchived,
            createdAt: ((_h = application.createdAt) === null || _h === void 0 ? void 0 : _h.toISOString()) || new Date().toISOString(),
            updatedAt: ((_j = application.updatedAt) === null || _j === void 0 ? void 0 : _j.toISOString()) || new Date().toISOString()
        };
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
            status: true,
            message: 'Training application status updated successfully',
            data: {
                application: formattedApplication
            }
        });
    }
    catch (error) {
        console.error('Error in updateTrainingApplicationStatus:', error);
        (0, ErrorHandler_1.dbError)(error, res);
    }
});
// Bulk update training application statuses
const bulkUpdateTrainingApplicationStatus = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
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
        if (!applicationIds || !Array.isArray(applicationIds) || applicationIds.length === 0) {
            res.status(ResponseCode_1.ResponseCode.BAD_REQUEST).json({
                status: false,
                message: 'Application IDs array is required'
            });
            return;
        }
        // Validate status
        const validStatuses = [
            TrainingApplication_2.TrainingApplicationStatus.APPROVED,
            TrainingApplication_2.TrainingApplicationStatus.REJECTED,
            TrainingApplication_2.TrainingApplicationStatus.HOLD,
            TrainingApplication_2.TrainingApplicationStatus.SHORTLISTED,
            TrainingApplication_2.TrainingApplicationStatus.ENROLLED
        ];
        if (!validStatuses.includes(status)) {
            res.status(ResponseCode_1.ResponseCode.BAD_REQUEST).json({
                status: false,
                message: 'Invalid status. Must be one of: approved, rejected, hold, shortlisted, enrolled'
            });
            return;
        }
        const statusUpdate = {
            status: status,
            changedAt: new Date(),
            changedBy: new mongoose_1.default.Types.ObjectId(adminId),
            notes: notes || '',
            stage: stage || 'admin_review'
        };
        const updates = [];
        for (const appId of applicationIds) {
            if (mongoose_1.default.Types.ObjectId.isValid(appId)) {
                const application = yield TrainingApplication_1.default.findById(appId);
                if (application) {
                    application.statusHistory.push(statusUpdate);
                    application.status = status;
                    if (stage === 'admin_review') {
                        application.adminReview = {
                            reviewedBy: new mongoose_1.default.Types.ObjectId(adminId),
                            reviewedAt: new Date(),
                            status: status,
                            notes: notes || '',
                            feedback: feedback || ''
                        };
                    }
                    yield application.save();
                    updates.push(application._id);
                }
            }
        }
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
            status: true,
            message: `${updates.length} training application(s) updated successfully`,
            data: {
                updatedCount: updates.length,
                updatedApplicationIds: updates.map(id => id.toString())
            }
        });
    }
    catch (error) {
        console.error('Error in bulkUpdateTrainingApplicationStatus:', error);
        (0, ErrorHandler_1.dbError)(error, res);
    }
});
exports.default = {
    getAllTrainingApplications,
    getApplicationsByTraining,
    getTrainingApplicationStats,
    updateTrainingApplicationStatus,
    bulkUpdateTrainingApplicationStatus
};

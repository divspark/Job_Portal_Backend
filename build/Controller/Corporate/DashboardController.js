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
const JobApplication_1 = __importStar(require("../../Model/JobApplication"));
const TrainingApplication_1 = __importStar(require("../../Model/TrainingApplication"));
const Job_1 = __importDefault(require("../../Model/Job"));
const Training_1 = __importDefault(require("../../Model/Training"));
const ResponseCode_1 = require("../../Lib/Utils/ResponseCode");
const ErrorHandler_1 = require("../../Lib/Utils/ErrorHandler");
const SHORTLISTED_STATUSES = [
    JobApplication_1.JobApplicationStatus.SHORTLISTED,
    JobApplication_1.JobApplicationStatus.APPROVED
];
const SHORTLISTED_TRAINING_STATUSES = [
    TrainingApplication_1.TrainingApplicationStatus.SHORTLISTED,
    TrainingApplication_1.TrainingApplicationStatus.APPROVED
];
const getDashboardOverview = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        console.log("getCorporateDashboardOverview");
        console.log(req.User);
        const corporateId = (_a = req.User) === null || _a === void 0 ? void 0 : _a._id;
        if (!corporateId) {
            res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
                status: false,
                message: 'Corporate not authenticated'
            });
            return;
        }
        const corporateObjectId = new mongoose_1.default.Types.ObjectId(corporateId);
        const { startDate, endDate } = req.query;
        let startDateObj;
        let endDateObj;
        if (startDate) {
            const parsed = new Date(startDate);
            if (!Number.isNaN(parsed.getTime())) {
                parsed.setHours(0, 0, 0, 0);
                startDateObj = parsed;
            }
        }
        if (endDate) {
            const parsed = new Date(endDate);
            if (!Number.isNaN(parsed.getTime())) {
                parsed.setHours(23, 59, 59, 999);
                endDateObj = parsed;
            }
        }
        // Get active jobs count
        const activeJobsCount = yield Job_1.default.countDocuments({
            postedBy: corporateObjectId,
            status: 'active'
        });
        // Get active trainings count
        const activeTrainingsCount = yield Training_1.default.countDocuments({
            postedBy: corporateObjectId,
            status: 'active'
        });
        // Get all active job IDs for this corporate
        const activeJobIds = yield Job_1.default.find({
            postedBy: corporateObjectId,
            status: 'active'
        }).distinct('_id').then((ids) => ids.map((id) => new mongoose_1.default.Types.ObjectId(id)));
        // Get all active training IDs for this corporate
        const activeTrainingIds = yield Training_1.default.find({
            postedBy: corporateObjectId,
            status: 'active'
        }).distinct('_id').then((ids) => ids.map((id) => new mongoose_1.default.Types.ObjectId(id)));
        // Build match stage for job applications
        const jobApplicationMatchStage = {
            isActive: true,
            jobId: { $in: activeJobIds }
        };
        // Build match stage for training applications
        const trainingApplicationMatchStage = {
            isActive: true,
            trainingId: { $in: activeTrainingIds }
        };
        // Add date filters if provided
        if (startDateObj || endDateObj) {
            const dateFilter = {};
            if (startDateObj) {
                dateFilter.$gte = startDateObj;
            }
            if (endDateObj) {
                dateFilter.$lte = endDateObj;
            }
            jobApplicationMatchStage.applicationDate = dateFilter;
            trainingApplicationMatchStage.applicationDate = dateFilter;
        }
        // Get total applications for jobs
        const totalJobApplications = yield JobApplication_1.default.countDocuments(jobApplicationMatchStage);
        // Get total applications for trainings
        const totalTrainingApplications = yield TrainingApplication_1.default.countDocuments(trainingApplicationMatchStage);
        // Get shortlisted job applications
        const shortlistedJobApplications = yield JobApplication_1.default.countDocuments(Object.assign(Object.assign({}, jobApplicationMatchStage), { status: { $in: SHORTLISTED_STATUSES } }));
        // Get shortlisted training applications
        const shortlistedTrainingApplications = yield TrainingApplication_1.default.countDocuments(Object.assign(Object.assign({}, trainingApplicationMatchStage), { status: { $in: SHORTLISTED_TRAINING_STATUSES } }));
        // Get interviews scheduled for jobs
        const interviewsScheduledJobs = yield JobApplication_1.default.countDocuments(Object.assign(Object.assign({}, jobApplicationMatchStage), { status: JobApplication_1.JobApplicationStatus.INTERVIEW_SCHEDULED }));
        // Get interviews scheduled for trainings (using corporateReview.interviewDate as indicator)
        const interviewsScheduledTrainings = yield TrainingApplication_1.default.countDocuments(Object.assign(Object.assign({}, trainingApplicationMatchStage), { 'corporateReview.interviewDate': { $exists: true, $ne: null } }));
        // Get hired candidates for jobs (ACCEPTED status)
        const hiredJobs = yield JobApplication_1.default.countDocuments(Object.assign(Object.assign({}, jobApplicationMatchStage), { status: JobApplication_1.JobApplicationStatus.ACCEPTED }));
        // Get enrolled/completed candidates for trainings
        const enrolledTrainings = yield TrainingApplication_1.default.countDocuments(Object.assign(Object.assign({}, trainingApplicationMatchStage), { status: { $in: [TrainingApplication_1.TrainingApplicationStatus.ENROLLED, TrainingApplication_1.TrainingApplicationStatus.COMPLETED] } }));
        const totals = {
            activeJobs: activeJobsCount,
            activeTrainings: activeTrainingsCount,
            totalApplications: totalJobApplications + totalTrainingApplications,
            totalShortlisted: shortlistedJobApplications + shortlistedTrainingApplications,
            interviewsScheduled: interviewsScheduledJobs + interviewsScheduledTrainings,
            hired: hiredJobs + enrolledTrainings
        };
        // Get job status breakdown
        const jobStatusBreakdownAggregation = yield JobApplication_1.default.aggregate([
            { $match: jobApplicationMatchStage },
            {
                $lookup: {
                    from: 'jobs',
                    localField: 'jobId',
                    foreignField: '_id',
                    as: 'job'
                }
            },
            { $unwind: { path: '$job', preserveNullAndEmptyArrays: true } },
            {
                $group: {
                    _id: '$jobId',
                    jobTitle: { $first: '$job.jobTitle' },
                    jobStatus: { $first: '$job.status' },
                    totalApplications: { $sum: 1 },
                    shortlisted: {
                        $sum: {
                            $cond: [{ $in: ['$status', SHORTLISTED_STATUSES] }, 1, 0]
                        }
                    },
                    interviewsScheduled: {
                        $sum: {
                            $cond: [{ $eq: ['$status', JobApplication_1.JobApplicationStatus.INTERVIEW_SCHEDULED] }, 1, 0]
                        }
                    },
                    hired: {
                        $sum: {
                            $cond: [{ $eq: ['$status', JobApplication_1.JobApplicationStatus.ACCEPTED] }, 1, 0]
                        }
                    }
                }
            },
            { $sort: { totalApplications: -1 } }
        ]);
        const jobStatusBreakdown = jobStatusBreakdownAggregation.map((item) => {
            var _a, _b, _c, _d, _e, _f, _g, _h;
            return ({
                jobId: (_b = (_a = item._id) === null || _a === void 0 ? void 0 : _a.toString()) !== null && _b !== void 0 ? _b : '',
                jobTitle: (_c = item.jobTitle) !== null && _c !== void 0 ? _c : null,
                status: (_d = item.jobStatus) !== null && _d !== void 0 ? _d : null,
                totalApplications: (_e = item.totalApplications) !== null && _e !== void 0 ? _e : 0,
                shortlisted: (_f = item.shortlisted) !== null && _f !== void 0 ? _f : 0,
                interviewsScheduled: (_g = item.interviewsScheduled) !== null && _g !== void 0 ? _g : 0,
                hired: (_h = item.hired) !== null && _h !== void 0 ? _h : 0
            });
        });
        // Get training status breakdown
        const trainingStatusBreakdownAggregation = yield TrainingApplication_1.default.aggregate([
            { $match: trainingApplicationMatchStage },
            {
                $lookup: {
                    from: 'trainings',
                    localField: 'trainingId',
                    foreignField: '_id',
                    as: 'training'
                }
            },
            { $unwind: { path: '$training', preserveNullAndEmptyArrays: true } },
            {
                $group: {
                    _id: '$trainingId',
                    trainingTitle: { $first: '$training.title' },
                    trainingStatus: { $first: '$training.status' },
                    totalApplications: { $sum: 1 },
                    shortlisted: {
                        $sum: {
                            $cond: [{ $in: ['$status', SHORTLISTED_TRAINING_STATUSES] }, 1, 0]
                        }
                    },
                    interviewsScheduled: {
                        $sum: {
                            $cond: [
                                {
                                    $and: [
                                        { $ne: [{ $ifNull: ['$corporateReview', null] }, null] },
                                        { $ne: [{ $ifNull: ['$corporateReview.interviewDate', null] }, null] }
                                    ]
                                },
                                1,
                                0
                            ]
                        }
                    },
                    enrolled: {
                        $sum: {
                            $cond: [
                                {
                                    $in: [
                                        '$status',
                                        [TrainingApplication_1.TrainingApplicationStatus.ENROLLED, TrainingApplication_1.TrainingApplicationStatus.COMPLETED]
                                    ]
                                },
                                1,
                                0
                            ]
                        }
                    }
                }
            },
            { $sort: { totalApplications: -1 } }
        ]);
        const trainingStatusBreakdown = trainingStatusBreakdownAggregation.map((item) => {
            var _a, _b, _c, _d, _e, _f, _g, _h;
            return ({
                trainingId: (_b = (_a = item._id) === null || _a === void 0 ? void 0 : _a.toString()) !== null && _b !== void 0 ? _b : '',
                trainingTitle: (_c = item.trainingTitle) !== null && _c !== void 0 ? _c : null,
                status: (_d = item.trainingStatus) !== null && _d !== void 0 ? _d : null,
                totalApplications: (_e = item.totalApplications) !== null && _e !== void 0 ? _e : 0,
                shortlisted: (_f = item.shortlisted) !== null && _f !== void 0 ? _f : 0,
                interviewsScheduled: (_g = item.interviewsScheduled) !== null && _g !== void 0 ? _g : 0,
                enrolled: (_h = item.enrolled) !== null && _h !== void 0 ? _h : 0
            });
        });
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
            status: true,
            data: {
                totals,
                jobStatusBreakdown,
                trainingStatusBreakdown,
                dateFilter: {
                    startDate: startDateObj === null || startDateObj === void 0 ? void 0 : startDateObj.toISOString(),
                    endDate: endDateObj === null || endDateObj === void 0 ? void 0 : endDateObj.toISOString()
                }
            },
            message: 'Corporate dashboard fetched successfully'
        });
    }
    catch (error) {
        (0, ErrorHandler_1.dbError)(error, res);
    }
});
const CorporateDashboardController = {
    getDashboardOverview
};
exports.default = CorporateDashboardController;

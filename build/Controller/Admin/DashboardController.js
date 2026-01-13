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
const JobApplication_1 = __importStar(require("../../Model/JobApplication"));
const TrainingApplication_1 = __importStar(require("../../Model/TrainingApplication"));
const Job_1 = __importDefault(require("../../Model/Job"));
const Training_1 = __importDefault(require("../../Model/Training"));
const Corporate_1 = __importDefault(require("../../Model/Corporate"));
const Recruiter_1 = __importDefault(require("../../Model/Recruiter"));
const JobSeeker_1 = __importDefault(require("../../Model/JobSeeker"));
const Trainer_1 = __importDefault(require("../../Model/Trainer"));
const ResponseCode_1 = require("../../Lib/Utils/ResponseCode");
const ErrorHandler_1 = require("../../Lib/Utils/ErrorHandler");
const getDashboardOverview = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        console.log("getAdminDashboardOverview");
        console.log(req.User);
        // Get total active corporate
        const activeCorporate = yield Corporate_1.default.countDocuments({
            status: 'active'
        });
        // Get total active/pending jobs
        const activePendingJobs = yield Job_1.default.countDocuments({
            status: { $in: ['active', 'pending'] }
        });
        // Get total active jobs
        const activeJobs = yield Job_1.default.countDocuments({
            status: 'active'
        });
        // Get total active job seekers (count all job seekers)
        const activeJobSeekers = yield JobSeeker_1.default.countDocuments({});
        // Get total active trainers (count all trainers)
        const activeTrainers = yield Trainer_1.default.countDocuments({});
        // Get total active recruiters
        const activeRecruiters = yield Recruiter_1.default.countDocuments({
            status: 'active'
        });
        // Get total active trainings
        const activeTrainings = yield Training_1.default.countDocuments({
            status: 'active'
        });
        const totals = {
            activeCorporate,
            activePendingJobs,
            activeJobs,
            activeJobSeekers,
            activeTrainers,
            activeRecruiters,
            activeTrainings
        };
        // Get job tracker breakdown
        const jobTrackerAggregation = yield JobApplication_1.default.aggregate([
            {
                $match: {
                    isActive: true
                }
            },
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
                $lookup: {
                    from: 'corporates',
                    localField: 'job.postedBy',
                    foreignField: '_id',
                    as: 'corporate'
                }
            },
            { $unwind: { path: '$corporate', preserveNullAndEmptyArrays: true } },
            {
                $group: {
                    _id: '$jobId',
                    jobTitle: { $first: '$job.jobTitle' },
                    jobStatus: { $first: '$job.status' },
                    companyId: { $first: '$job.postedBy' },
                    companyName: { $first: '$corporate.basicInformation.companyName' },
                    totalApplied: { $sum: 1 },
                    totalApproved: {
                        $sum: {
                            $cond: [{ $eq: ['$status', JobApplication_1.JobApplicationStatus.APPROVED] }, 1, 0]
                        }
                    },
                    totalHold: {
                        $sum: {
                            $cond: [{ $eq: ['$status', JobApplication_1.JobApplicationStatus.HOLD] }, 1, 0]
                        }
                    },
                    totalRejected: {
                        $sum: {
                            $cond: [{ $eq: ['$status', JobApplication_1.JobApplicationStatus.REJECTED] }, 1, 0]
                        }
                    },
                    recruiters: {
                        $addToSet: '$appliedBy'
                    }
                }
            },
            {
                $project: {
                    _id: 1,
                    jobTitle: 1,
                    jobStatus: 1,
                    companyId: 1,
                    companyName: 1,
                    totalApplied: 1,
                    totalApproved: 1,
                    totalHold: 1,
                    totalRejected: 1,
                    totalRecruiters: {
                        $size: {
                            $filter: {
                                input: '$recruiters',
                                as: 'recruiter',
                                cond: { $ne: ['$$recruiter', null] }
                            }
                        }
                    }
                }
            },
            { $sort: { totalApplied: -1 } }
        ]);
        const jobTracker = jobTrackerAggregation.map((item) => {
            var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m;
            return ({
                jobId: (_b = (_a = item._id) === null || _a === void 0 ? void 0 : _a.toString()) !== null && _b !== void 0 ? _b : '',
                jobTitle: (_c = item.jobTitle) !== null && _c !== void 0 ? _c : null,
                companyId: (_e = (_d = item.companyId) === null || _d === void 0 ? void 0 : _d.toString()) !== null && _e !== void 0 ? _e : null,
                companyName: (_f = item.companyName) !== null && _f !== void 0 ? _f : null,
                jobStatus: (_g = item.jobStatus) !== null && _g !== void 0 ? _g : null,
                totalApplied: (_h = item.totalApplied) !== null && _h !== void 0 ? _h : 0,
                totalApproved: (_j = item.totalApproved) !== null && _j !== void 0 ? _j : 0,
                totalHold: (_k = item.totalHold) !== null && _k !== void 0 ? _k : 0,
                totalRejected: (_l = item.totalRejected) !== null && _l !== void 0 ? _l : 0,
                totalRecruiters: (_m = item.totalRecruiters) !== null && _m !== void 0 ? _m : 0
            });
        });
        // Get training tracker breakdown
        const trainingTrackerAggregation = yield TrainingApplication_1.default.aggregate([
            {
                $match: {
                    isActive: true
                }
            },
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
                $lookup: {
                    from: 'corporates',
                    localField: 'training.postedBy',
                    foreignField: '_id',
                    as: 'corporate'
                }
            },
            { $unwind: { path: '$corporate', preserveNullAndEmptyArrays: true } },
            {
                $group: {
                    _id: '$trainingId',
                    trainingTitle: { $first: '$training.title' },
                    trainingStatus: { $first: '$training.status' },
                    companyId: { $first: '$training.postedBy' },
                    companyName: { $first: '$corporate.basicInformation.companyName' },
                    totalApplied: { $sum: 1 },
                    totalApproved: {
                        $sum: {
                            $cond: [{ $eq: ['$status', TrainingApplication_1.TrainingApplicationStatus.APPROVED] }, 1, 0]
                        }
                    },
                    totalHold: {
                        $sum: {
                            $cond: [{ $eq: ['$status', TrainingApplication_1.TrainingApplicationStatus.HOLD] }, 1, 0]
                        }
                    },
                    totalRejected: {
                        $sum: {
                            $cond: [{ $eq: ['$status', TrainingApplication_1.TrainingApplicationStatus.REJECTED] }, 1, 0]
                        }
                    },
                    trainers: {
                        $addToSet: '$applicantId'
                    }
                }
            },
            {
                $project: {
                    _id: 1,
                    trainingTitle: 1,
                    trainingStatus: 1,
                    companyId: 1,
                    companyName: 1,
                    totalApplied: 1,
                    totalApproved: 1,
                    totalHold: 1,
                    totalRejected: 1,
                    totalTrainers: {
                        $size: {
                            $filter: {
                                input: '$trainers',
                                as: 'trainer',
                                cond: { $ne: ['$$trainer', null] }
                            }
                        }
                    }
                }
            },
            { $sort: { totalApplied: -1 } }
        ]);
        const trainingTracker = trainingTrackerAggregation.map((item) => {
            var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m;
            return ({
                trainingId: (_b = (_a = item._id) === null || _a === void 0 ? void 0 : _a.toString()) !== null && _b !== void 0 ? _b : '',
                trainingTitle: (_c = item.trainingTitle) !== null && _c !== void 0 ? _c : null,
                companyId: (_e = (_d = item.companyId) === null || _d === void 0 ? void 0 : _d.toString()) !== null && _e !== void 0 ? _e : null,
                companyName: (_f = item.companyName) !== null && _f !== void 0 ? _f : null,
                trainingStatus: (_g = item.trainingStatus) !== null && _g !== void 0 ? _g : null,
                totalApplied: (_h = item.totalApplied) !== null && _h !== void 0 ? _h : 0,
                totalApproved: (_j = item.totalApproved) !== null && _j !== void 0 ? _j : 0,
                totalHold: (_k = item.totalHold) !== null && _k !== void 0 ? _k : 0,
                totalRejected: (_l = item.totalRejected) !== null && _l !== void 0 ? _l : 0,
                totalTrainers: (_m = item.totalTrainers) !== null && _m !== void 0 ? _m : 0
            });
        });
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
            status: true,
            data: {
                totals,
                jobTracker,
                trainingTracker
            },
            message: 'Admin dashboard fetched successfully'
        });
    }
    catch (error) {
        (0, ErrorHandler_1.dbError)(error, res);
    }
});
const AdminDashboardController = {
    getDashboardOverview
};
exports.default = AdminDashboardController;

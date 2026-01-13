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
const JobSeeker_1 = __importDefault(require("../../Model/JobSeeker"));
const ResponseCode_1 = require("../../Lib/Utils/ResponseCode");
const ErrorHandler_1 = require("../../Lib/Utils/ErrorHandler");
const SELECTED_STATUSES = [
    JobApplication_1.JobApplicationStatus.APPROVED,
    JobApplication_1.JobApplicationStatus.SHORTLISTED,
    JobApplication_1.JobApplicationStatus.INTERVIEW_SCHEDULED,
    JobApplication_1.JobApplicationStatus.INTERVIEW_COMPLETED
];
const TOP_HIRING_COMPANIES_LIMIT = 50;
const getDashboardOverview = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c, _d, _e;
    try {
        console.log("getDashboardOverview");
        console.log(req.User);
        const recruiterId = (_a = req.User) === null || _a === void 0 ? void 0 : _a._id;
        if (!recruiterId) {
            res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
                status: false,
                message: 'Recruiter not authenticated'
            });
            return;
        }
        const recruiterObjectId = new mongoose_1.default.Types.ObjectId(recruiterId);
        const { startDate, endDate } = req.query;
        const limitParam = Number.parseInt(req.query.limit || '', 50);
        const topLimit = Number.isFinite(limitParam) && limitParam > 0
            ? Math.min(limitParam, TOP_HIRING_COMPANIES_LIMIT)
            : TOP_HIRING_COMPANIES_LIMIT;
        const recruiterCandidateIds = yield JobSeeker_1.default.find({ addedBy: recruiterObjectId })
            .distinct('_id')
            .then((ids) => ids.map((id) => new mongoose_1.default.Types.ObjectId(id)))
            .catch(() => []);
        const matchStage = {
            isActive: true,
            $or: [
                { appliedBy: recruiterObjectId }
                // ...(recruiterCandidateIds.length > 0
                //     ? [{ applicantId: { $in: recruiterCandidateIds } }]
                //     : [])
            ]
        };
        if (((_b = matchStage.$or) === null || _b === void 0 ? void 0 : _b.length) === 1) {
            delete matchStage.$or;
            matchStage.appliedBy = recruiterObjectId;
        }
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
        if (startDateObj || endDateObj) {
            matchStage.applicationDate = {};
            if (startDateObj) {
                matchStage.applicationDate.$gte = startDateObj;
            }
            if (endDateObj) {
                matchStage.applicationDate.$lte = endDateObj;
            }
        }
        const statusBreakdown = yield JobApplication_1.default.aggregate([
            { $match: matchStage },
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 }
                }
            }
        ]);
        const statusMap = statusBreakdown.reduce((acc, item) => {
            if (item === null || item === void 0 ? void 0 : item._id) {
                acc[item._id] = item.count;
            }
            return acc;
        }, {});
        const totals = {
            submitted: statusBreakdown.reduce((sum, item) => sum + item.count, 0),
            selected: SELECTED_STATUSES.reduce((sum, status) => { var _a; return sum + ((_a = statusMap[status]) !== null && _a !== void 0 ? _a : 0); }, 0),
            offered: (_c = statusMap[JobApplication_1.JobApplicationStatus.OFFERED]) !== null && _c !== void 0 ? _c : 0,
            joined: (_d = statusMap[JobApplication_1.JobApplicationStatus.ACCEPTED]) !== null && _d !== void 0 ? _d : 0,
            hold: (_e = statusMap[JobApplication_1.JobApplicationStatus.HOLD]) !== null && _e !== void 0 ? _e : 0
        };
        const topHiringCompaniesAggregation = yield JobApplication_1.default.aggregate([
            { $match: matchStage },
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
                    companyName: { $first: '$corporate.basicInformation.companyName' },
                    submitted: { $sum: 1 },
                    selected: {
                        $sum: {
                            $cond: [{ $in: ['$status', SELECTED_STATUSES] }, 1, 0]
                        }
                    },
                    offered: {
                        $sum: {
                            $cond: [{ $eq: ['$status', JobApplication_1.JobApplicationStatus.OFFERED] }, 1, 0]
                        }
                    },
                    joined: {
                        $sum: {
                            $cond: [{ $eq: ['$status', JobApplication_1.JobApplicationStatus.ACCEPTED] }, 1, 0]
                        }
                    },
                    hold: {
                        $sum: {
                            $cond: [{ $eq: ['$status', JobApplication_1.JobApplicationStatus.HOLD] }, 1, 0]
                        }
                    }
                }
            },
            { $sort: { submitted: -1, selected: -1 } },
            { $limit: topLimit }
        ]);
        const topHiringCompanies = topHiringCompaniesAggregation.map((item) => {
            var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k;
            return ({
                jobId: (_b = (_a = item._id) === null || _a === void 0 ? void 0 : _a.toString()) !== null && _b !== void 0 ? _b : '',
                jobTitle: (_c = item.jobTitle) !== null && _c !== void 0 ? _c : null,
                companyName: (_d = item.companyName) !== null && _d !== void 0 ? _d : null,
                submitted: (_e = item.submitted) !== null && _e !== void 0 ? _e : 0,
                selected: (_f = item.selected) !== null && _f !== void 0 ? _f : 0,
                offered: (_g = item.offered) !== null && _g !== void 0 ? _g : 0,
                joined: (_h = item.joined) !== null && _h !== void 0 ? _h : 0,
                hold: (_j = item.hold) !== null && _j !== void 0 ? _j : 0,
                status: (_k = item.jobStatus) !== null && _k !== void 0 ? _k : null
            });
        });
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
            status: true,
            data: {
                totals,
                topHiringCompanies,
                dateFilter: {
                    startDate: startDateObj === null || startDateObj === void 0 ? void 0 : startDateObj.toISOString(),
                    endDate: endDateObj === null || endDateObj === void 0 ? void 0 : endDateObj.toISOString()
                }
            },
            message: 'Recruiter dashboard fetched successfully'
        });
    }
    catch (error) {
        (0, ErrorHandler_1.dbError)(error, res);
    }
});
const RecruiterDashboardController = {
    getDashboardOverview
};
exports.default = RecruiterDashboardController;

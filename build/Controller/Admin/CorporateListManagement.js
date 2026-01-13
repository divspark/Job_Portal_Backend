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
const Corporate_1 = __importDefault(require("../../Model/Corporate"));
const Job_1 = __importDefault(require("../../Model/Job"));
const Training_1 = __importDefault(require("../../Model/Training"));
const Recruiter_1 = __importDefault(require("../../Model/Recruiter"));
const JobApplication_1 = __importDefault(require("../../Model/JobApplication"));
const TrainingApplication_1 = __importDefault(require("../../Model/TrainingApplication"));
const ResponseCode_1 = require("../../Lib/Utils/ResponseCode");
const ErrorHandler_1 = require("../../Lib/Utils/ErrorHandler");
// Get all corporates/companies with filters and pagination
const getAllCorporates = (req, res) => {
    try {
        const { page = 1, limit = 20, status, verification, isVerified, industry, companySize, location, search, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;
        // Build filter object
        const filter = {};
        if (status) {
            filter.status = status; // 'active', 'inactive', 'blocked', 'pending'
        }
        // Support both 'verification' and 'isVerified' parameters
        if (verification) {
            if (verification === 'verified')
                filter.isVerified = true;
            else if (verification === 'unverified')
                filter.isVerified = false;
        }
        else if (isVerified !== undefined) {
            // Handle isVerified as boolean string
            filter.isVerified = String(isVerified) === 'true';
        }
        if (industry)
            filter.industryType = new RegExp(industry, 'i');
        // companySize is not in the model, skip this filter
        if (location && !search) {
            const locationRegex = new RegExp(location, 'i');
            filter.$or = [
                { city: locationRegex },
                { state: locationRegex },
                { currentAddress: locationRegex }
            ];
        }
        // Search filter (takes precedence over location filter)
        if (search) {
            const searchRegex = new RegExp(search, 'i');
            const searchConditions = [
                { 'basicInformation.companyName': searchRegex },
                { 'basicInformation.companyEmail': searchRegex },
                { 'spocInformation.fullName': searchRegex },
                { 'spocInformation.email': searchRegex },
                { industryType: searchRegex },
                { city: searchRegex },
                { state: searchRegex }
            ];
            // If location filter is also specified, combine them with AND logic
            if (location) {
                const locationRegex = new RegExp(location, 'i');
                filter.$and = [
                    { $or: searchConditions },
                    {
                        $or: [
                            { city: locationRegex },
                            { state: locationRegex },
                            { currentAddress: locationRegex }
                        ]
                    }
                ];
            }
            else {
                filter.$or = searchConditions;
            }
        }
        // Build sort object
        const sort = {};
        sort[sortBy] = sortOrder === 'asc' ? 1 : -1;
        const pageNum = parseInt(String(page));
        const limitNum = parseInt(String(limit));
        const skip = (pageNum - 1) * limitNum;
        // Execute query with pagination
        Promise.all([
            Corporate_1.default.find(filter)
                .select('-password')
                .sort(sort)
                .skip(skip)
                .limit(limitNum),
            Corporate_1.default.countDocuments(filter)
        ])
            .then((_a) => __awaiter(void 0, [_a], void 0, function* ([corporates, totalCorporates]) {
            const totalPages = Math.ceil(totalCorporates / limitNum);
            // Get job and training counts for all corporates
            const corporateIds = corporates.map((c) => c._id);
            const [jobCounts, trainingCounts] = yield Promise.all([
                Job_1.default.aggregate([
                    { $match: { postedBy: { $in: corporateIds } } },
                    { $group: { _id: '$postedBy', count: { $sum: 1 } } }
                ]),
                Training_1.default.aggregate([
                    { $match: { postedBy: { $in: corporateIds } } },
                    { $group: { _id: '$postedBy', count: { $sum: 1 } } }
                ])
            ]);
            // Create maps for quick lookup
            const jobCountMap = new Map(jobCounts.map((jc) => [jc._id.toString(), jc.count]));
            const trainingCountMap = new Map(trainingCounts.map((tc) => [tc._id.toString(), tc.count]));
            // Format corporates data
            const formattedCorporates = corporates.map((corporate) => {
                var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k;
                const corporateId = corporate._id.toString();
                return {
                    _id: corporateId,
                    companyName: ((_a = corporate.basicInformation) === null || _a === void 0 ? void 0 : _a.companyName) || 'N/A',
                    companyLogo: ((_b = corporate.basicInformation) === null || _b === void 0 ? void 0 : _b.companyLogo) || '',
                    companyDescription: ((_c = corporate.basicInformation) === null || _c === void 0 ? void 0 : _c.companyDescription) || '',
                    email: ((_d = corporate.basicInformation) === null || _d === void 0 ? void 0 : _d.companyEmail) || 'N/A',
                    contactNumber: ((_e = corporate.basicInformation) === null || _e === void 0 ? void 0 : _e.companyContactNumber) || null,
                    website: ((_f = corporate.basicInformation) === null || _f === void 0 ? void 0 : _f.websiteURL) || '',
                    companyType: ((_g = corporate.basicInformation) === null || _g === void 0 ? void 0 : _g.companyType) || '',
                    spocName: ((_h = corporate.spocInformation) === null || _h === void 0 ? void 0 : _h.fullName) || 'N/A',
                    spocEmail: ((_j = corporate.spocInformation) === null || _j === void 0 ? void 0 : _j.email) || '',
                    spocContact: ((_k = corporate.spocInformation) === null || _k === void 0 ? void 0 : _k.contactNumber) || null,
                    industryType: corporate.industryType || 'N/A',
                    location: corporate.city && corporate.state ? `${corporate.city}, ${corporate.state}` : (corporate.city || corporate.state || 'N/A'),
                    city: corporate.city || '',
                    state: corporate.state || '',
                    currentAddress: corporate.currentAddress || '',
                    pincode: corporate.pincode || '',
                    panCardNumber: corporate.panCardNumber || '',
                    gstin: corporate.gstin || '',
                    bankName: corporate.bankName || '',
                    status: corporate.status || 'pending',
                    isVerified: corporate.isVerified || false,
                    verificationStatus: corporate.isVerified ? 'verified' : 'unverified',
                    signupProgress: corporate.signupProgress || 0,
                    completedStages: corporate.completedStages || [],
                    currentStage: corporate.currentStage || 1,
                    jobsPosted: jobCountMap.get(corporateId) || 0,
                    trainingsPosted: trainingCountMap.get(corporateId) || 0,
                    createdAt: corporate.createdAt ? corporate.createdAt.toISOString() : null,
                    updatedAt: corporate.updatedAt ? corporate.updatedAt.toISOString() : null
                };
            });
            res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
                status: true,
                message: 'Corporates retrieved successfully',
                data: {
                    corporates: formattedCorporates,
                    pagination: {
                        currentPage: pageNum,
                        totalPages,
                        total: totalCorporates,
                        limit: limitNum,
                        hasNextPage: pageNum < totalPages,
                        hasPrevPage: pageNum > 1
                    }
                }
            });
        }))
            .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
    }
    catch (error) {
        res.status(ResponseCode_1.ResponseCode.SERVER_ERROR).json({
            status: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};
// Get corporate details by ID
const getCorporateDetails = (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose_1.default.Types.ObjectId.isValid(id)) {
            res.status(ResponseCode_1.ResponseCode.BAD_REQUEST).json({
                status: false,
                message: 'Invalid corporate ID'
            });
            return;
        }
        Corporate_1.default.findById(id)
            .select('-password')
            .then((corporate) => __awaiter(void 0, void 0, void 0, function* () {
            var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k;
            if (!corporate) {
                res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Corporate not found'
                });
                return;
            }
            // Get jobs count and statistics for this corporate
            const [totalJobs, activeJobs, inactiveJobs, closedJobs, totalTrainings, activeTrainings, inactiveTrainings, closedTrainings, totalRecruiters, activeRecruiters] = yield Promise.all([
                Job_1.default.countDocuments({ postedBy: id }),
                Job_1.default.countDocuments({ postedBy: id, status: 'active' }),
                Job_1.default.countDocuments({ postedBy: id, status: 'inactive' }),
                Job_1.default.countDocuments({ postedBy: id, status: 'closed' }),
                Training_1.default.countDocuments({ postedBy: id }),
                Training_1.default.countDocuments({ postedBy: id, status: 'active' }),
                Training_1.default.countDocuments({ postedBy: id, status: 'inactive' }),
                Training_1.default.countDocuments({ postedBy: id, status: 'closed' }),
                Recruiter_1.default.countDocuments({ corporateId: id }),
                Recruiter_1.default.countDocuments({ corporateId: id, isActive: true })
            ]);
            // Get job application statistics
            const jobIds = yield Job_1.default.find({ postedBy: id }).distinct('_id');
            const jobApplicationStats = yield JobApplication_1.default.aggregate([
                {
                    $match: {
                        jobId: { $in: jobIds },
                        isActive: true
                    }
                },
                {
                    $group: {
                        _id: null,
                        totalApplications: { $sum: 1 },
                        pending: {
                            $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
                        },
                        shortlisted: {
                            $sum: { $cond: [{ $eq: ['$status', 'shortlisted'] }, 1, 0] }
                        },
                        interviewScheduled: {
                            $sum: { $cond: [{ $eq: ['$status', 'interview_scheduled'] }, 1, 0] }
                        },
                        hired: {
                            $sum: { $cond: [{ $eq: ['$status', 'accepted'] }, 1, 0] }
                        },
                        rejected: {
                            $sum: { $cond: [{ $eq: ['$status', 'rejected'] }, 1, 0] }
                        }
                    }
                }
            ]);
            // Get training application statistics
            const trainingIds = yield Training_1.default.find({ postedBy: id }).distinct('_id');
            const trainingApplicationStats = yield TrainingApplication_1.default.aggregate([
                {
                    $match: {
                        trainingId: { $in: trainingIds },
                        isActive: true
                    }
                },
                {
                    $group: {
                        _id: null,
                        totalApplications: { $sum: 1 },
                        pending: {
                            $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
                        },
                        shortlisted: {
                            $sum: { $cond: [{ $eq: ['$status', 'shortlisted'] }, 1, 0] }
                        },
                        selected: {
                            $sum: { $cond: [{ $eq: ['$status', 'selected'] }, 1, 0] }
                        },
                        rejected: {
                            $sum: { $cond: [{ $eq: ['$status', 'rejected'] }, 1, 0] }
                        }
                    }
                }
            ]);
            const jobAppStats = jobApplicationStats[0] || {
                totalApplications: 0,
                pending: 0,
                shortlisted: 0,
                interviewScheduled: 0,
                hired: 0,
                rejected: 0
            };
            const trainingAppStats = trainingApplicationStats[0] || {
                totalApplications: 0,
                pending: 0,
                shortlisted: 0,
                selected: 0,
                rejected: 0
            };
            // Calculate overall metrics
            const totalApplications = jobAppStats.totalApplications + trainingAppStats.totalApplications;
            const acceptedCandidates = jobAppStats.hired + trainingAppStats.selected;
            const rejectedCandidates = jobAppStats.rejected + trainingAppStats.rejected;
            const holdUnderReview = jobAppStats.pending + trainingAppStats.pending;
            const formattedCorporate = {
                _id: corporate._id.toString(),
                basicInformation: {
                    companyName: ((_a = corporate.basicInformation) === null || _a === void 0 ? void 0 : _a.companyName) || 'N/A',
                    companyLogo: ((_b = corporate.basicInformation) === null || _b === void 0 ? void 0 : _b.companyLogo) || '',
                    companyEmail: ((_c = corporate.basicInformation) === null || _c === void 0 ? void 0 : _c.companyEmail) || 'N/A',
                    companyContactNumber: ((_d = corporate.basicInformation) === null || _d === void 0 ? void 0 : _d.companyContactNumber) || null,
                    websiteURL: ((_e = corporate.basicInformation) === null || _e === void 0 ? void 0 : _e.websiteURL) || '',
                    companyType: ((_f = corporate.basicInformation) === null || _f === void 0 ? void 0 : _f.companyType) || '',
                    companyDescription: ((_g = corporate.basicInformation) === null || _g === void 0 ? void 0 : _g.companyDescription) || ''
                },
                spocInformation: {
                    fullName: ((_h = corporate.spocInformation) === null || _h === void 0 ? void 0 : _h.fullName) || 'N/A',
                    email: ((_j = corporate.spocInformation) === null || _j === void 0 ? void 0 : _j.email) || '',
                    contactNumber: ((_k = corporate.spocInformation) === null || _k === void 0 ? void 0 : _k.contactNumber) || null
                },
                companyDetails: {
                    industryType: corporate.industryType || 'N/A',
                    currentAddress: corporate.currentAddress || '',
                    city: corporate.city || '',
                    state: corporate.state || '',
                    pincode: corporate.pincode || '',
                    panCardNumber: corporate.panCardNumber || '',
                    panCardFile: corporate.panCardFile || '',
                    gstin: corporate.gstin || '',
                    bankName: corporate.bankName || '',
                    bankAccountNumber: corporate.bankAccountNumber || '',
                    ifscCode: corporate.ifscCode || '',
                    chequeOrStatementFile: corporate.chequeOrStatementFile || ''
                },
                status: corporate.status || 'pending',
                isVerified: corporate.isVerified || false,
                verificationStatus: corporate.isVerified ? 'verified' : 'unverified',
                signupProgress: corporate.signupProgress || 0,
                completedStages: corporate.completedStages || [],
                currentStage: corporate.currentStage || 1,
                createdAt: corporate.createdAt ? corporate.createdAt.toISOString() : null,
                updatedAt: corporate.updatedAt ? corporate.updatedAt.toISOString() : null,
                // 🆕 TOP-LEVEL KEY METRICS (Easy access for frontend)
                totalApplications: totalApplications,
                acceptedCandidates: acceptedCandidates,
                rejectedCandidates: rejectedCandidates,
                holdUnderReview: holdUnderReview,
                // Detailed Activity statistics
                statistics: {
                    jobs: {
                        total: totalJobs,
                        active: activeJobs,
                        inactive: inactiveJobs,
                        closed: closedJobs,
                        applications: {
                            total: jobAppStats.totalApplications,
                            pending: jobAppStats.pending,
                            shortlisted: jobAppStats.shortlisted,
                            interviewScheduled: jobAppStats.interviewScheduled,
                            hired: jobAppStats.hired,
                            rejected: jobAppStats.rejected
                        }
                    },
                    trainings: {
                        total: totalTrainings,
                        active: activeTrainings,
                        inactive: inactiveTrainings,
                        closed: closedTrainings,
                        applications: {
                            total: trainingAppStats.totalApplications,
                            pending: trainingAppStats.pending,
                            shortlisted: trainingAppStats.shortlisted,
                            selected: trainingAppStats.selected,
                            rejected: trainingAppStats.rejected
                        }
                    },
                    recruiters: {
                        total: totalRecruiters,
                        active: activeRecruiters,
                        inactive: totalRecruiters - activeRecruiters
                    }
                }
            };
            res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
                status: true,
                message: 'Corporate details retrieved successfully',
                data: {
                    corporate: formattedCorporate
                }
            });
        }))
            .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
    }
    catch (error) {
        res.status(ResponseCode_1.ResponseCode.SERVER_ERROR).json({
            status: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};
// Get corporate statistics
const getCorporateStats = (req, res) => {
    try {
        Promise.all([
            Corporate_1.default.countDocuments(),
            Corporate_1.default.countDocuments({ status: 'active' }),
            Corporate_1.default.countDocuments({ isVerified: true }),
            Corporate_1.default.countDocuments({ status: 'pending' }),
            Corporate_1.default.countDocuments({ status: 'blocked' }),
            Corporate_1.default.aggregate([
                {
                    $group: {
                        _id: '$industryType',
                        count: { $sum: 1 }
                    }
                },
                { $sort: { count: -1 } },
                { $limit: 10 }
            ]),
            Corporate_1.default.aggregate([
                {
                    $group: {
                        _id: '$basicInformation.companyType',
                        count: { $sum: 1 }
                    }
                },
                { $sort: { count: -1 } },
                { $limit: 10 }
            ]),
            Corporate_1.default.aggregate([
                {
                    $group: {
                        _id: { city: '$city', state: '$state' },
                        count: { $sum: 1 }
                    }
                },
                { $sort: { count: -1 } },
                { $limit: 10 }
            ])
        ])
            .then(([total, active, verified, pending, blocked, industries, companyTypes, locations]) => {
            res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
                status: true,
                message: 'Corporate statistics retrieved successfully',
                data: {
                    statistics: {
                        total,
                        active,
                        inactive: total - active,
                        pending,
                        blocked,
                        verified,
                        unverified: total - verified,
                        byIndustry: industries.map((item) => ({
                            industry: item._id || 'Not specified',
                            count: item.count
                        })),
                        byCompanyType: companyTypes.map((item) => ({
                            companyType: item._id || 'Not specified',
                            count: item.count
                        })),
                        byLocation: locations.map((item) => ({
                            location: item._id.city && item._id.state
                                ? `${item._id.city}, ${item._id.state}`
                                : (item._id.city || item._id.state || 'Not specified'),
                            count: item.count
                        }))
                    }
                }
            });
        })
            .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
    }
    catch (error) {
        res.status(ResponseCode_1.ResponseCode.SERVER_ERROR).json({
            status: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};
const CorporateListManagementController = {
    getAllCorporates,
    getCorporateDetails,
    getCorporateStats
};
exports.default = CorporateListManagementController;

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
const Job_1 = __importDefault(require("../../Model/Job"));
const JobApplication_1 = __importDefault(require("../../Model/JobApplication"));
const ResponseCode_1 = require("../../Lib/Utils/ResponseCode");
const ErrorHandler_1 = require("../../Lib/Utils/ErrorHandler");
const Dropdown_1 = __importDefault(require("../../Model/Dropdown"));
// Get all jobs with filters and pagination
const getAllJobs = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { page = 1, limit = 10, status, search, sortBy = 'createdAt', sortOrder = 'desc', jobType, experienceLevel, city, state, modeOfWork, genderPreference, isWalkInInterview, applicantId } = req.query;
        // Build filter object
        const filter = {};
        // If applicantId is provided, find jobs this applicant has applied to
        let appliedJobIds = [];
        if (applicantId) {
            const applications = yield JobApplication_1.default.find({
                jobSeekerId: new mongoose_1.default.Types.ObjectId(applicantId),
                isActive: true
            }).select('jobId');
            appliedJobIds = applications.map(app => app.jobId);
            if (appliedJobIds.length > 0) {
                filter._id = { $in: appliedJobIds };
            }
            else {
                // No applications found, return empty result
                filter._id = null;
            }
        }
        // Handle status as either single value or array
        if (status) {
            if (Array.isArray(status)) {
                filter.status = { $in: status };
            }
            else {
                filter.status = status;
            }
        }
        if (jobType) {
            filter.jobType = jobType;
        }
        if (experienceLevel) {
            filter.experienceLevel = experienceLevel;
        }
        if (city) {
            filter.city = new RegExp(city, 'i');
        }
        if (state) {
            filter.state = new RegExp(state, 'i');
        }
        if (modeOfWork) {
            filter.modeOfWork = modeOfWork;
        }
        if (genderPreference) {
            filter.genderPreference = genderPreference;
        }
        if (isWalkInInterview !== undefined) {
            filter.isWalkInInterview = isWalkInInterview === 'true';
        }
        // Build search filter
        if (search) {
            filter.$or = [
                { jobTitle: new RegExp(search, 'i') },
                { jobDescription: new RegExp(search, 'i') },
                { officeLocation: new RegExp(search, 'i') },
                { city: new RegExp(search, 'i') },
                { state: new RegExp(search, 'i') }
            ];
        }
        // Build sort object
        const sort = {};
        sort[sortBy] = sortOrder === 'asc' ? 1 : -1;
        // Calculate pagination
        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const skip = (pageNum - 1) * limitNum;
        // Execute query with population
        Job_1.default.find(filter)
            .populate('postedBy')
            .populate('requiredSkills', 'skillName isActive')
            .sort(sort)
            .skip(skip)
            .limit(limitNum)
            .then((jobs) => __awaiter(void 0, void 0, void 0, function* () {
            // Get total count for pagination
            const totalJobs = yield Job_1.default.countDocuments(filter);
            const totalPages = Math.ceil(totalJobs / limitNum);
            // Get statistics
            const stats = yield Job_1.default.aggregate([
                { $match: filter },
                {
                    $group: {
                        _id: null,
                        totalJobs: { $sum: 1 },
                        activeJobs: {
                            $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] }
                        },
                        inactiveJobs: {
                            $sum: { $cond: [{ $eq: ['$status', 'inactive'] }, 1, 0] }
                        },
                        closedJobs: {
                            $sum: { $cond: [{ $eq: ['$status', 'closed'] }, 1, 0] }
                        },
                        pendingJobs: {
                            $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
                        },
                        walkInJobs: {
                            $sum: { $cond: ['$isWalkInInterview', 1, 0] }
                        }
                    }
                }
            ]);
            // Get application counts for all jobs
            const jobIds = jobs.map((job) => job._id);
            const applicationCounts = yield JobApplication_1.default.aggregate([
                {
                    $match: {
                        jobId: { $in: jobIds },
                        isActive: true
                    }
                },
                {
                    $group: {
                        _id: '$jobId',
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
                        interviewCompleted: {
                            $sum: { $cond: [{ $eq: ['$status', 'interview_completed'] }, 1, 0] }
                        },
                        offered: {
                            $sum: { $cond: [{ $eq: ['$status', 'offered'] }, 1, 0] }
                        },
                        hired: {
                            $sum: { $cond: [{ $eq: ['$status', 'accepted'] }, 1, 0] }
                        },
                        rejected: {
                            $sum: { $cond: [{ $eq: ['$status', 'rejected'] }, 1, 0] }
                        },
                        hold: {
                            $sum: { $cond: [{ $eq: ['$status', 'hold'] }, 1, 0] }
                        }
                    }
                }
            ]);
            // Create a map for quick lookup
            const applicationCountMap = new Map();
            applicationCounts.forEach((count) => {
                applicationCountMap.set(count._id.toString(), count);
            });
            // Format jobs with complete corporate information and application counts
            const formattedJobs = jobs.map((job) => {
                var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k;
                const corporate = job.postedBy;
                const appCounts = applicationCountMap.get(job._id.toString()) || {
                    totalApplications: 0,
                    pending: 0,
                    shortlisted: 0,
                    interviewScheduled: 0,
                    interviewCompleted: 0,
                    offered: 0,
                    hired: 0,
                    rejected: 0,
                    hold: 0
                };
                return {
                    _id: job._id,
                    jobTitle: job.jobTitle,
                    jobType: job.jobType,
                    jobDescription: job.jobDescription,
                    workingHours: job.workingHours,
                    workingDays: job.workingDays,
                    isSundayWorking: job.isSundayWorking,
                    officeLocation: job.officeLocation,
                    city: job.city,
                    state: job.state,
                    pincode: job.pincode,
                    modeOfWork: job.modeOfWork,
                    experienceLevel: job.experienceLevel,
                    genderPreference: job.genderPreference,
                    minimumEducation: job.minimumEducation,
                    englishLevel: job.englishLevel,
                    regionalLanguageRequired: job.regionalLanguageRequired,
                    preferredAgeRange: job.preferredAgeRange,
                    requiredSkills: job.requiredSkills,
                    salaryRange: job.salaryRange,
                    salaryType: job.salaryType,
                    numberOfOpenings: job.numberOfOpenings,
                    twoWheelerMandatory: job.twoWheelerMandatory,
                    isWalkInInterview: job.isWalkInInterview,
                    walkInDate: job.walkInDate,
                    walkInTime: job.walkInTime,
                    walkInAddress: job.walkInAddress,
                    spocName: job.spocName,
                    spocNumber: job.spocNumber,
                    status: job.status,
                    createdAt: job.createdAt,
                    updatedAt: job.updatedAt,
                    // Corporate information (properly formatted)
                    postedBy: corporate ? {
                        _id: corporate._id,
                        companyName: ((_a = corporate.basicInformation) === null || _a === void 0 ? void 0 : _a.companyName) || 'N/A',
                        companyDescription: ((_b = corporate.basicInformation) === null || _b === void 0 ? void 0 : _b.companyDescription) || '',
                        companyEmail: ((_c = corporate.basicInformation) === null || _c === void 0 ? void 0 : _c.companyEmail) || '',
                        companyLogo: ((_d = corporate.basicInformation) === null || _d === void 0 ? void 0 : _d.companyLogo) || '',
                        companyContactNumber: ((_e = corporate.basicInformation) === null || _e === void 0 ? void 0 : _e.companyContactNumber) || null,
                        companyType: ((_f = corporate.basicInformation) === null || _f === void 0 ? void 0 : _f.companyType) || '',
                        websiteURL: ((_g = corporate.basicInformation) === null || _g === void 0 ? void 0 : _g.websiteURL) || '',
                        spocName: ((_h = corporate.spocInformation) === null || _h === void 0 ? void 0 : _h.fullName) || 'N/A',
                        spocEmail: ((_j = corporate.spocInformation) === null || _j === void 0 ? void 0 : _j.email) || '',
                        spocContact: ((_k = corporate.spocInformation) === null || _k === void 0 ? void 0 : _k.contactNumber) || null,
                        city: corporate.city || '',
                        state: corporate.state || '',
                        industryType: corporate.industryType || '',
                        status: corporate.status || 'pending',
                        isVerified: corporate.isVerified || false
                    } : null,
                    // Application/Candidate statistics
                    applicationStats: {
                        total: appCounts.totalApplications,
                        pending: appCounts.pending,
                        shortlisted: appCounts.shortlisted,
                        interviewScheduled: appCounts.interviewScheduled,
                        interviewCompleted: appCounts.interviewCompleted,
                        offered: appCounts.offered,
                        hired: appCounts.hired,
                        rejected: appCounts.rejected,
                        hold: appCounts.hold
                    }
                };
            });
            res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
                status: true,
                message: 'Jobs retrieved successfully',
                data: {
                    jobs: formattedJobs,
                    pagination: {
                        currentPage: pageNum,
                        totalPages,
                        totalJobs,
                        limit: limitNum,
                        hasNextPage: pageNum < totalPages,
                        hasPrevPage: pageNum > 1
                    },
                    statistics: stats[0] || {
                        totalJobs: 0,
                        activeJobs: 0,
                        inactiveJobs: 0,
                        closedJobs: 0,
                        pendingJobs: 0,
                        walkInJobs: 0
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
});
// Get job details by ID
const getJobDetails = (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose_1.default.Types.ObjectId.isValid(id)) {
            res.status(ResponseCode_1.ResponseCode.BAD_REQUEST).json({
                status: false,
                message: 'Invalid job ID'
            });
            return;
        }
        Job_1.default.findById(id)
            .populate('postedBy')
            // .populate('requiredSkills', 'skillName isActive')
            .then((job) => __awaiter(void 0, void 0, void 0, function* () {
            var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k;
            if (!job) {
                res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Job not found'
                });
                return;
            }
            // Get application counts for this job
            const applicationCounts = yield JobApplication_1.default.aggregate([
                {
                    $match: {
                        jobId: new mongoose_1.default.Types.ObjectId(id),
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
                        interviewCompleted: {
                            $sum: { $cond: [{ $eq: ['$status', 'interview_completed'] }, 1, 0] }
                        },
                        offered: {
                            $sum: { $cond: [{ $eq: ['$status', 'offered'] }, 1, 0] }
                        },
                        hired: {
                            $sum: { $cond: [{ $eq: ['$status', 'accepted'] }, 1, 0] }
                        },
                        rejected: {
                            $sum: { $cond: [{ $eq: ['$status', 'rejected'] }, 1, 0] }
                        },
                        hold: {
                            $sum: { $cond: [{ $eq: ['$status', 'hold'] }, 1, 0] }
                        }
                    }
                }
            ]);
            const appCounts = applicationCounts[0] || {
                totalApplications: 0,
                pending: 0,
                shortlisted: 0,
                interviewScheduled: 0,
                interviewCompleted: 0,
                offered: 0,
                hired: 0,
                rejected: 0,
                hold: 0
            };
            // job.requiredSkills
            const skillsDropdown = yield Dropdown_1.default.findOne({ dropdownId: 'skills' });
            let resolved1Skills = [];
            if (skillsDropdown) {
                const jobSkillIds = (job.requiredSkills || []).map((id) => id.toString());
                console.log(jobSkillIds);
                const resolvedSkills = skillsDropdown.values.filter((val) => {
                    const valueId = val === null || val === void 0 ? void 0 : val._id;
                    if (!valueId) {
                        return false;
                    }
                    return jobSkillIds.includes(valueId.toString());
                });
                console.log(resolvedSkills);
                resolved1Skills = resolvedSkills;
                job.requiredSkills = resolvedSkills;
            }
            console.log(job.requiredSkills);
            // Format job with complete corporate information
            const corporate = job.postedBy;
            const formattedJob = {
                _id: job._id,
                jobTitle: job.jobTitle,
                jobType: job.jobType,
                jobDescription: job.jobDescription,
                workingHours: job.workingHours,
                workingDays: job.workingDays,
                isSundayWorking: job.isSundayWorking,
                officeLocation: job.officeLocation,
                city: job.city,
                state: job.state,
                pincode: job.pincode,
                modeOfWork: job.modeOfWork,
                experienceLevel: job.experienceLevel,
                genderPreference: job.genderPreference,
                minimumEducation: job.minimumEducation,
                englishLevel: job.englishLevel,
                regionalLanguageRequired: job.regionalLanguageRequired,
                preferredAgeRange: job.preferredAgeRange,
                requiredSkills: resolved1Skills,
                salaryRange: job.salaryRange,
                salaryType: job.salaryType,
                numberOfOpenings: job.numberOfOpenings,
                twoWheelerMandatory: job.twoWheelerMandatory,
                isWalkInInterview: job.isWalkInInterview,
                walkInDate: job.walkInDate,
                walkInTime: job.walkInTime,
                walkInAddress: job.walkInAddress,
                spocName: job.spocName,
                spocNumber: job.spocNumber,
                status: job.status,
                createdAt: job.createdAt,
                updatedAt: job.updatedAt,
                // Complete corporate information
                postedBy: corporate ? {
                    _id: corporate._id,
                    companyName: ((_a = corporate.basicInformation) === null || _a === void 0 ? void 0 : _a.companyName) || 'N/A',
                    companyDescription: ((_b = corporate.basicInformation) === null || _b === void 0 ? void 0 : _b.companyDescription) || '',
                    companyEmail: ((_c = corporate.basicInformation) === null || _c === void 0 ? void 0 : _c.companyEmail) || '',
                    companyLogo: ((_d = corporate.basicInformation) === null || _d === void 0 ? void 0 : _d.companyLogo) || '',
                    companyContactNumber: ((_e = corporate.basicInformation) === null || _e === void 0 ? void 0 : _e.companyContactNumber) || null,
                    companyType: ((_f = corporate.basicInformation) === null || _f === void 0 ? void 0 : _f.companyType) || '',
                    websiteURL: ((_g = corporate.basicInformation) === null || _g === void 0 ? void 0 : _g.websiteURL) || '',
                    spocName: ((_h = corporate.spocInformation) === null || _h === void 0 ? void 0 : _h.fullName) || 'N/A',
                    spocEmail: ((_j = corporate.spocInformation) === null || _j === void 0 ? void 0 : _j.email) || '',
                    spocContact: ((_k = corporate.spocInformation) === null || _k === void 0 ? void 0 : _k.contactNumber) || null,
                    currentAddress: corporate.currentAddress || '',
                    city: corporate.city || '',
                    state: corporate.state || '',
                    pincode: corporate.pincode || '',
                    industryType: corporate.industryType || '',
                    status: corporate.status || 'pending',
                    isVerified: corporate.isVerified || false,
                    signupProgress: corporate.signupProgress || 0
                } : null,
                // Application/Candidate statistics
                applicationStats: {
                    total: appCounts.totalApplications,
                    pending: appCounts.pending,
                    shortlisted: appCounts.shortlisted,
                    interviewScheduled: appCounts.interviewScheduled,
                    interviewCompleted: appCounts.interviewCompleted,
                    offered: appCounts.offered,
                    hired: appCounts.hired,
                    rejected: appCounts.rejected,
                    hold: appCounts.hold
                }
            };
            res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
                status: true,
                message: 'Job details retrieved successfully',
                data: {
                    job: formattedJob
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
// Get jobs by corporate
const getJobsByCorporate = (req, res) => {
    try {
        const { corporateId } = req.params;
        const { page = 1, limit = 10, status, search, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;
        if (!mongoose_1.default.Types.ObjectId.isValid(corporateId)) {
            res.status(ResponseCode_1.ResponseCode.BAD_REQUEST).json({
                status: false,
                message: 'Invalid corporate ID'
            });
            return;
        }
        // Build filter object
        const filter = {
            postedBy: corporateId
        };
        if (status) {
            filter.status = status;
        }
        if (search) {
            filter.$or = [
                { jobTitle: new RegExp(search, 'i') },
                { jobDescription: new RegExp(search, 'i') },
                { officeLocation: new RegExp(search, 'i') }
            ];
        }
        // Build sort object
        const sort = {};
        sort[sortBy] = sortOrder === 'asc' ? 1 : -1;
        // Calculate pagination
        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const skip = (pageNum - 1) * limitNum;
        // Execute query
        Job_1.default.find(filter)
            .populate('requiredSkills', 'name category')
            .sort(sort)
            .skip(skip)
            .limit(limitNum)
            .then((jobs) => __awaiter(void 0, void 0, void 0, function* () {
            const totalJobs = yield Job_1.default.countDocuments(filter);
            const totalPages = Math.ceil(totalJobs / limitNum);
            res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
                status: true,
                message: 'Corporate jobs retrieved successfully',
                data: {
                    jobs,
                    pagination: {
                        currentPage: pageNum,
                        totalPages,
                        totalJobs,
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
// Get job statistics
const getJobStatistics = (req, res) => {
    try {
        Job_1.default.aggregate([
            {
                $group: {
                    _id: null,
                    totalJobs: { $sum: 1 },
                    activeJobs: {
                        $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] }
                    },
                    inactiveJobs: {
                        $sum: { $cond: [{ $eq: ['$status', 'inactive'] }, 1, 0] }
                    },
                    closedJobs: {
                        $sum: { $cond: [{ $eq: ['$status', 'closed'] }, 1, 0] }
                    },
                    walkInJobs: {
                        $sum: { $cond: ['$isWalkInInterview', 1, 0] }
                    },
                    remoteJobs: {
                        $sum: { $cond: [{ $eq: ['$modeOfWork', 'remote'] }, 1, 0] }
                    },
                    hybridJobs: {
                        $sum: { $cond: [{ $eq: ['$modeOfWork', 'hybrid'] }, 1, 0] }
                    },
                    onSiteJobs: {
                        $sum: { $cond: [{ $eq: ['$modeOfWork', 'on-site'] }, 1, 0] }
                    }
                }
            }
        ]).then((stats) => {
            // Get jobs by city
            Job_1.default.aggregate([
                {
                    $group: {
                        _id: '$city',
                        count: { $sum: 1 }
                    }
                },
                { $sort: { count: -1 } },
                { $limit: 10 }
            ]).then((cityStats) => {
                // Get jobs by experience level
                Job_1.default.aggregate([
                    {
                        $group: {
                            _id: '$experienceLevel',
                            count: { $sum: 1 }
                        }
                    },
                    { $sort: { count: -1 } }
                ]).then((experienceStats) => {
                    res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
                        status: true,
                        message: 'Job statistics retrieved successfully',
                        data: {
                            overview: stats[0] || {
                                totalJobs: 0,
                                activeJobs: 0,
                                inactiveJobs: 0,
                                closedJobs: 0,
                                walkInJobs: 0,
                                remoteJobs: 0,
                                hybridJobs: 0,
                                onSiteJobs: 0
                            },
                            topCities: cityStats,
                            experienceLevels: experienceStats
                        }
                    });
                });
            });
        }).catch((error) => (0, ErrorHandler_1.dbError)(error, res));
    }
    catch (error) {
        res.status(ResponseCode_1.ResponseCode.SERVER_ERROR).json({
            status: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};
const JobListManagementController = {
    getAllJobs,
    getJobDetails,
    getJobsByCorporate,
    getJobStatistics
};
exports.default = JobListManagementController;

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
exports.GetJob = exports.GetJobs = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const ResponseCode_1 = require("../../Lib/Utils/ResponseCode");
const Job_1 = __importDefault(require("../../Model/Job"));
const ErrorHandler_1 = require("../../Lib/Utils/ErrorHandler");
const Dropdown_1 = __importDefault(require("../../Model/Dropdown"));
const normalizeSkills = (skills) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    if (!Array.isArray(skills)) {
        return [];
    }
    console.log(skills);
    const skillsDropdown = yield Dropdown_1.default.findOne({ dropdownId: 'skills', isActive: true }).lean();
    const dropdownSkillMap = (_b = (_a = skillsDropdown === null || skillsDropdown === void 0 ? void 0 : skillsDropdown.values) === null || _a === void 0 ? void 0 : _a.reduce((acc, value) => {
        if (value && value._id) {
            acc.set(value._id.toString(), value);
        }
        return acc;
    }, new Map())) !== null && _b !== void 0 ? _b : new Map();
    console.log(dropdownSkillMap);
    console.log("---------------------------");
    return skills.map(skill => {
        const dropdownSkill = dropdownSkillMap.get(skill._id.toString());
        console.log(dropdownSkill);
        return dropdownSkill;
    });
});
/**
 * Get jobs with pagination, filtering and sorting
 */
const GetJobs = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        // Parse pagination parameters
        const page = parseInt(req.query.page || '1', 10);
        const limit = parseInt(req.query.limit || '10', 10);
        const skip = (page - 1) * limit;
        // Parse filter parameters
        const search = req.query.search || '';
        const location = req.query.location || '';
        const experienceLevel = req.query.experienceLevel || '';
        const jobType = req.query.jobType || '';
        const status = req.query.status || 'active';
        // Parse sort parameters
        const sortBy = req.query.sortBy || 'createdAt';
        const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;
        // Build match stage for filtering
        const matchStage = {};
        if (status) {
            matchStage.status = status;
        }
        // Add search filter if provided
        if (search) {
            matchStage.$or = [
                { jobTitle: { $regex: search, $options: 'i' } },
                { qualificationsNeeded: { $regex: search, $options: 'i' } },
                { requiredSkills: { $regex: search, $options: 'i' } }
            ];
        }
        // Add location filter if provided
        if (location) {
            matchStage.location = { $regex: location, $options: 'i' };
        }
        // Add experience level filter if provided
        if (experienceLevel) {
            matchStage.experienceLevel = experienceLevel;
        }
        // Add job type filter if provided
        if (jobType) {
            matchStage.jobType = jobType;
        }
        // Build sort object
        const sortStage = {};
        sortStage[sortBy] = sortOrder;
        const [jobs, jobCount] = yield Promise.all([
            Job_1.default.aggregate([
                { $match: matchStage },
                {
                    $lookup: {
                        from: 'corporates',
                        localField: 'postedBy',
                        foreignField: '_id',
                        as: 'companyDetails'
                    }
                },
                {
                    $unwind: {
                        path: '$companyDetails',
                        preserveNullAndEmptyArrays: true
                    }
                },
                { $sort: sortStage },
                {
                    $project: {
                        _id: 1,
                        jobTitle: 1,
                        jobType: 1,
                        location: 1,
                        isRemote: 1,
                        applicationDeadline: 1,
                        experienceLevel: 1,
                        requiredSkills: 1,
                        salaryRange: 1,
                        contractType: 1,
                        createdAt: 1,
                        // Address information
                        officeLocation: 1,
                        city: 1,
                        state: 1,
                        pincode: 1,
                        companyDetails: {
                            companyName: '$companyDetails.basicInformation.companyName',
                            companyLogo: '$companyDetails.basicInformation.companyLogo',
                            companyType: '$companyDetails.basicInformation.companyType'
                        },
                        status: 1
                    }
                },
                { $skip: skip },
                { $limit: limit }
            ]),
            Job_1.default.countDocuments(matchStage)
        ]);
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
            status: true,
            message: 'Jobs retrieved successfully',
            data: jobs,
            pagination: {
                total: jobCount,
                currentPage: page,
                totalPages: Math.ceil(jobCount / limit)
            }
        });
    }
    catch (error) {
        (0, ErrorHandler_1.dbError)(error, res);
    }
});
exports.GetJobs = GetJobs;
/**
 * Get a specific job by ID with company details
 */
const GetJob = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j;
    try {
        const { id } = req.params;
        if (!mongoose_1.default.Types.ObjectId.isValid(id)) {
            res.status(ResponseCode_1.ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: 'Invalid job ID format'
            });
            return;
        }
        const job = yield Job_1.default.findById(new mongoose_1.default.Types.ObjectId(id))
            .populate({
            path: 'postedBy',
            select: 'basicInformation spocInformation'
        })
            .lean();
        if (!job) {
            res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Job not found or you do not have permission to view it'
            });
            return;
        }
        const corporate = job.postedBy && typeof job.postedBy === 'object' && !Array.isArray(job.postedBy)
            ? job.postedBy
            : null;
        const formattedJob = Object.assign(Object.assign({}, job), { postedBy: corporate
                ? {
                    _id: corporate._id,
                    companyName: ((_a = corporate.basicInformation) === null || _a === void 0 ? void 0 : _a.companyName) || 'N/A',
                    companyLogo: ((_b = corporate.basicInformation) === null || _b === void 0 ? void 0 : _b.companyLogo) || '',
                    companyEmail: ((_c = corporate.basicInformation) === null || _c === void 0 ? void 0 : _c.companyEmail) || '',
                    companyType: ((_d = corporate.basicInformation) === null || _d === void 0 ? void 0 : _d.companyType) || '',
                    websiteURL: ((_e = corporate.basicInformation) === null || _e === void 0 ? void 0 : _e.websiteURL) || '',
                    companyContactNumber: ((_f = corporate.basicInformation) === null || _f === void 0 ? void 0 : _f.companyContactNumber) || null,
                    spocName: ((_g = corporate.spocInformation) === null || _g === void 0 ? void 0 : _g.fullName) || 'N/A',
                    spocEmail: ((_h = corporate.spocInformation) === null || _h === void 0 ? void 0 : _h.email) || '',
                    spocPhone: ((_j = corporate.spocInformation) === null || _j === void 0 ? void 0 : _j.phoneNumber) || ''
                }
                : null, requiredSkills: yield normalizeSkills(job.requiredSkills) });
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
            status: true,
            message: 'Job details retrieved successfully',
            data: formattedJob
        });
    }
    catch (error) {
        (0, ErrorHandler_1.dbError)(error, res);
    }
});
exports.GetJob = GetJob;
exports.default = {
    GetJobs: exports.GetJobs,
    GetJob: exports.GetJob
};

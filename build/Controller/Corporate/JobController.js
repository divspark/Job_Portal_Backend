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
exports.UpdateJob = exports.GetJob = exports.GetJobsByCompany = exports.CreateJob = void 0;
const ResponseCode_1 = require("../../Lib/Utils/ResponseCode");
const Job_1 = __importDefault(require("../../Model/Job"));
const JobApplication_1 = __importDefault(require("../../Model/JobApplication"));
const ErrorHandler_1 = require("../../Lib/Utils/ErrorHandler");
const ErrorHandler_2 = require("../../Lib/Utils/ErrorHandler");
const mongoose_1 = __importDefault(require("mongoose"));
const Dropdown_1 = __importDefault(require("../../Model/Dropdown"));
const CreateJob = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        yield (0, ErrorHandler_2.InputValidator)(req.body, {
            // Basic Details
            jobTitle: 'string',
            jobType: 'string',
            workingHours: 'string',
            workingDays: 'string',
            isSundayWorking: 'boolean',
            // Office Description
            officeLocation: 'string',
            city: 'string',
            state: 'string',
            pincode: 'string',
            modeOfWork: 'string',
            experienceLevel: 'string',
            genderPreference: 'string',
            minimumEducation: 'string',
            // Other Details
            englishLevel: 'string',
            regionalLanguageRequired: 'boolean',
            preferredAgeRange: 'string',
            requiredSkills: 'array',
            twoWheelerMandatory: 'boolean',
            // Job Description
            jobDescription: 'string',
            isWalkInInterview: 'boolean',
            // Walk-in Interview Details (optional)
            walkInDate: 'string',
            walkInTime: 'string',
            walkInAddress: 'string',
            spocName: 'string',
            spocNumber: 'string',
            // Salary Information
            salaryRange: 'object',
            salaryType: 'string'
        });
        // Additional validation for walk-in interview fields
        const isWalkIn = req.body.isWalkInInterview === true;
        if (isWalkIn) {
            const missingFields = [];
            if (!req.body.walkInDate)
                missingFields.push('walkInDate');
            if (!req.body.walkInTime)
                missingFields.push('walkInTime');
            if (!req.body.walkInAddress)
                missingFields.push('walkInAddress');
            if (!req.body.spocName)
                missingFields.push('spocName');
            if (!req.body.spocNumber)
                missingFields.push('spocNumber');
            if (missingFields.length > 0) {
                res.status(ResponseCode_1.ResponseCode.VALIDATION_ERROR || 400).json({
                    status: false,
                    message: `Walk-in interview fields are required: ${missingFields.join(', ')}`
                });
                return;
            }
        }
        // Create new job posting
        const job = new Job_1.default(Object.assign(Object.assign({}, req.body), { postedBy: (_a = req.User) === null || _a === void 0 ? void 0 : _a._id, status: 'pending' // Pending approval by admin
         }));
        yield job.save();
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
            status: true,
            message: 'Job posted successfully',
            data: job
        });
    }
    catch (error) {
        (0, ErrorHandler_1.dbError)(error, res);
    }
});
exports.CreateJob = CreateJob;
const GetJobsByCompany = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const page = parseInt(req.query.page || '1', 10);
        const limit = parseInt(req.query.limit || '10', 10);
        const skip = (page - 1) * limit;
        // Parse filter parameters
        const search = req.query.search || '';
        const location = req.query.location || '';
        const experienceLevel = req.query.experienceLevel || '';
        const jobType = req.query.jobType || '';
        const status = req.query.status; // Don't default to 'active' - show all jobs when no status specified
        // Parse sort parameters
        const sortBy = req.query.sortBy || 'createdAt';
        const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;
        // Build match stage for filtering
        const matchStage = {
            postedBy: new mongoose_1.default.Types.ObjectId((_a = req.User) === null || _a === void 0 ? void 0 : _a._id)
        };
        // Only apply status filter if a specific status is provided
        if (status && status.trim() !== '') {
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
                        from: 'skills',
                        localField: 'requiredSkills',
                        foreignField: '_id',
                        as: 'skillDetails',
                        pipeline: [
                            {
                                $project: {
                                    _id: 1,
                                    skillName: 1,
                                    isActive: 1
                                }
                            }
                        ]
                    }
                },
                { $sort: sortStage },
                { $skip: skip },
                { $limit: limit },
                { $project: { __v: 0 } }
            ]),
            Job_1.default.countDocuments(matchStage)
        ]);
        // Get additional data for each job
        const enhancedJobs = yield Promise.all(jobs.map((job) => __awaiter(void 0, void 0, void 0, function* () {
            var _a, _b, _c, _d, _e, _f, _g;
            // Get corporate details
            const corporate = (yield mongoose_1.default
                .model('Corporate')
                .findById(job.postedBy)
                .select('basicInformation spocInformation')
                .lean());
            // Get application statistics
            const applicationStats = yield JobApplication_1.default.aggregate([
                { $match: { jobId: job._id } },
                {
                    $group: {
                        _id: null,
                        totalApplications: { $sum: 1 },
                        pendingApplications: {
                            $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
                        },
                        shortlistedApplications: {
                            $sum: { $cond: [{ $eq: ['$status', 'shortlisted'] }, 1, 0] }
                        },
                        hiredApplications: {
                            $sum: { $cond: [{ $eq: ['$status', 'accepted'] }, 1, 0] }
                        }
                    }
                }
            ]);
            const stats = applicationStats[0] || {
                totalApplications: 0,
                pendingApplications: 0,
                shortlistedApplications: 0,
                hiredApplications: 0
            };
            return Object.assign(Object.assign({}, job), { 
                // Posted by details
                postedBy: corporate ? {
                    _id: corporate._id,
                    companyName: ((_a = corporate.basicInformation) === null || _a === void 0 ? void 0 : _a.companyName) || 'N/A',
                    companyLogo: ((_b = corporate.basicInformation) === null || _b === void 0 ? void 0 : _b.companyLogo) || '',
                    companyEmail: ((_c = corporate.basicInformation) === null || _c === void 0 ? void 0 : _c.companyEmail) || '',
                    companyType: ((_d = corporate.basicInformation) === null || _d === void 0 ? void 0 : _d.companyType) || '',
                    websiteURL: ((_e = corporate.basicInformation) === null || _e === void 0 ? void 0 : _e.websiteURL) || '',
                    companyContactNumber: ((_f = corporate.basicInformation) === null || _f === void 0 ? void 0 : _f.companyContactNumber) || null,
                    spocName: ((_g = corporate.spocInformation) === null || _g === void 0 ? void 0 : _g.fullName) || 'N/A'
                } : {
                    _id: null,
                    companyName: 'N/A',
                    companyLogo: '',
                    companyEmail: '',
                    companyType: '',
                    websiteURL: '',
                    companyContactNumber: null,
                    spocName: 'N/A'
                }, 
                // Salary information
                salary: {
                    salaryRange: job.salaryRange || null,
                    salaryType: job.salaryType || 'negotiable'
                }, 
                // Required skills (populated)
                requiredSkills: job.skillDetails || [], 
                // Application statistics
                applicationStats: stats });
        })));
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
            status: true,
            message: 'Jobs retrieved successfully',
            data: enhancedJobs,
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
exports.GetJobsByCompany = GetJobsByCompany;
const GetJob = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m;
    try {
        const { id } = req.params;
        const corporateId = (_a = req.User) === null || _a === void 0 ? void 0 : _a._id;
        if (!corporateId) {
            res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
                status: false,
                message: 'Authentication required'
            });
            return;
        }
        const job = yield Job_1.default.findOne({
            _id: new mongoose_1.default.Types.ObjectId(id),
            postedBy: new mongoose_1.default.Types.ObjectId(corporateId)
        })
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
        // Get corporate details
        const corporate = job.postedBy && typeof job.postedBy === 'object' && !Array.isArray(job.postedBy)
            ? job.postedBy
            : null;
        // Get application statistics
        const applicationStats = yield JobApplication_1.default.aggregate([
            { $match: { jobId: new mongoose_1.default.Types.ObjectId(id) } },
            {
                $group: {
                    _id: null,
                    totalApplications: { $sum: 1 },
                    pendingApplications: {
                        $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
                    },
                    shortlistedApplications: {
                        $sum: { $cond: [{ $eq: ['$status', 'shortlisted'] }, 1, 0] }
                    },
                    approvedApplications: {
                        $sum: { $cond: [{ $eq: ['$status', 'approved'] }, 1, 0] }
                    },
                    rejectedApplications: {
                        $sum: { $cond: [{ $eq: ['$status', 'rejected'] }, 1, 0] }
                    },
                    hiredApplications: {
                        $sum: { $cond: [{ $eq: ['$status', 'accepted'] }, 1, 0] }
                    }
                }
            }
        ]);
        const stats = applicationStats[0] || {
            totalApplications: 0,
            pendingApplications: 0,
            shortlistedApplications: 0,
            approvedApplications: 0,
            rejectedApplications: 0,
            hiredApplications: 0
        };
        const skillsDropdown = yield Dropdown_1.default.findOne({ dropdownId: 'skills', isActive: true }).lean();
        const dropdownSkillMap = (_c = (_b = skillsDropdown === null || skillsDropdown === void 0 ? void 0 : skillsDropdown.values) === null || _b === void 0 ? void 0 : _b.reduce((acc, value) => {
            if (value && value._id) {
                acc.set(value._id.toString(), value);
            }
            return acc;
        }, new Map())) !== null && _c !== void 0 ? _c : new Map();
        const formattedSkills = Array.isArray(job.requiredSkills)
            ? job.requiredSkills
                .map((skill) => {
                var _a, _b, _c, _d, _e, _f;
                if (!skill) {
                    return null;
                }
                const skillId = typeof skill === 'string'
                    ? skill
                    : skill instanceof mongoose_1.default.Types.ObjectId
                        ? skill.toString()
                        : skill._id
                            ? skill._id.toString()
                            : skill.id
                                ? skill.id.toString()
                                : typeof skill === 'object' && 'toString' in skill
                                    ? skill.toString()
                                    : null;
                if (!skillId) {
                    return null;
                }
                const dropdownSkill = dropdownSkillMap.get(skillId);
                if (dropdownSkill) {
                    return {
                        _id: dropdownSkill._id,
                        value: (_b = (_a = dropdownSkill.value) !== null && _a !== void 0 ? _a : dropdownSkill.skillName) !== null && _b !== void 0 ? _b : '',
                        label: (_d = (_c = dropdownSkill.label) !== null && _c !== void 0 ? _c : dropdownSkill.value) !== null && _d !== void 0 ? _d : '',
                        isActive: (_e = dropdownSkill.isActive) !== null && _e !== void 0 ? _e : true,
                        metadata: (_f = dropdownSkill.metadata) !== null && _f !== void 0 ? _f : {}
                    };
                }
                return {
                    _id: skillId,
                    value: typeof skill === 'string' ? skill : '',
                    label: typeof skill === 'string' ? skill : '',
                    isActive: true
                };
            })
                .filter((skill) => skill !== null)
            : [];
        // Enhanced job response with all requested data
        const enhancedJob = Object.assign(Object.assign({}, job), { 
            // Posted by details (populated)
            postedBy: corporate ? {
                _id: corporate._id,
                companyName: ((_d = corporate.basicInformation) === null || _d === void 0 ? void 0 : _d.companyName) || 'N/A',
                companyLogo: ((_e = corporate.basicInformation) === null || _e === void 0 ? void 0 : _e.companyLogo) || '',
                companyEmail: ((_f = corporate.basicInformation) === null || _f === void 0 ? void 0 : _f.companyEmail) || '',
                companyType: ((_g = corporate.basicInformation) === null || _g === void 0 ? void 0 : _g.companyType) || '',
                websiteURL: ((_h = corporate.basicInformation) === null || _h === void 0 ? void 0 : _h.websiteURL) || '',
                companyContactNumber: ((_j = corporate.basicInformation) === null || _j === void 0 ? void 0 : _j.companyContactNumber) || null,
                spocName: ((_k = corporate.spocInformation) === null || _k === void 0 ? void 0 : _k.fullName) || 'N/A',
                spocEmail: ((_l = corporate.spocInformation) === null || _l === void 0 ? void 0 : _l.email) || '',
                spocPhone: ((_m = corporate.spocInformation) === null || _m === void 0 ? void 0 : _m.phoneNumber) || ''
            } : {
                _id: null,
                companyName: 'N/A',
                companyLogo: '',
                companyEmail: '',
                companyType: '',
                websiteURL: '',
                companyContactNumber: null,
                spocName: 'N/A',
                spocEmail: '',
                spocPhone: ''
            }, 
            // Salary information
            salary: {
                salaryRange: job.salaryRange || null,
                salaryType: job.salaryType || 'negotiable'
            }, 
            // Required skills (populated)
            requiredSkills: formattedSkills, 
            // Application statistics
            applicationStats: stats, 
            // Number of applied candidates
            totalAppliedCandidates: stats.totalApplications });
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
            status: true,
            message: 'Job retrieved successfully',
            data: enhancedJob
        });
    }
    catch (error) {
        (0, ErrorHandler_1.dbError)(error, res);
    }
});
exports.GetJob = GetJob;
const UpdateJob = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const { id } = req.params;
        // Validate input for update (make fields optional)
        const validationRules = {};
        // Only validate fields that are present in the request
        if (req.body.jobTitle)
            validationRules.jobTitle = 'string';
        if (req.body.jobType)
            validationRules.jobType = 'string';
        if (req.body.workingHours)
            validationRules.workingHours = 'string';
        if (req.body.workingDays)
            validationRules.workingDays = 'string';
        if (req.body.isSundayWorking)
            validationRules.isSundayWorking = 'boolean';
        if (req.body.officeLocation)
            validationRules.officeLocation = 'string';
        if (req.body.city)
            validationRules.city = 'string';
        if (req.body.state)
            validationRules.state = 'string';
        if (req.body.pincode)
            validationRules.pincode = 'string';
        if (req.body.modeOfWork)
            validationRules.modeOfWork = 'string';
        if (req.body.experienceLevel)
            validationRules.experienceLevel = 'string';
        if (req.body.genderPreference)
            validationRules.genderPreference = 'string';
        if (req.body.minimumEducation)
            validationRules.minimumEducation = 'string';
        if (req.body.englishLevel)
            validationRules.englishLevel = 'string';
        if (req.body.regionalLanguageRequired !== undefined)
            validationRules.regionalLanguageRequired = 'boolean';
        if (req.body.preferredAgeRange)
            validationRules.preferredAgeRange = 'string';
        if (req.body.requiredSkills)
            validationRules.requiredSkills = 'array';
        if (req.body.twoWheelerMandatory)
            validationRules.twoWheelerMandatory = 'boolean';
        if (req.body.jobDescription)
            validationRules.jobDescription = 'string';
        if (req.body.isWalkInInterview !== undefined)
            validationRules.isWalkInInterview = 'boolean';
        // Walk-in Interview Fields (validate if present)
        if (req.body.walkInDate)
            validationRules.walkInDate = 'string';
        if (req.body.walkInTime)
            validationRules.walkInTime = 'string';
        if (req.body.walkInAddress)
            validationRules.walkInAddress = 'string';
        if (req.body.spocName)
            validationRules.spocName = 'string';
        if (req.body.spocNumber)
            validationRules.spocNumber = 'string';
        if (Object.keys(validationRules).length > 0) {
            yield (0, ErrorHandler_2.InputValidator)(req.body, validationRules);
        }
        const existingJob = yield Job_1.default.findOne({
            _id: new mongoose_1.default.Types.ObjectId(id),
            postedBy: new mongoose_1.default.Types.ObjectId((_a = req.User) === null || _a === void 0 ? void 0 : _a._id)
        });
        if (!existingJob) {
            res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Job not found or you do not have permission to update it'
            });
            return;
        }
        // Update job with new data
        const updatedJob = yield Job_1.default.findByIdAndUpdate(id, { $set: req.body }, { new: true, runValidators: true }).populate('requiredSkills', 'skillName isActive');
        if (!updatedJob) {
            res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Failed to update job'
            });
            return;
        }
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
            status: true,
            message: 'Job updated successfully',
            data: updatedJob
        });
    }
    catch (error) {
        (0, ErrorHandler_1.dbError)(error, res);
    }
});
exports.UpdateJob = UpdateJob;
// Don't forget to add UpdateJob to the JobController object
const JobController = {
    CreateJob: exports.CreateJob,
    GetJobsByCompany: exports.GetJobsByCompany,
    GetJob: exports.GetJob,
    UpdateJob: exports.UpdateJob
};
exports.default = JobController;

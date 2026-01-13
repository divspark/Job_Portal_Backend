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
const JobSeeker_1 = __importDefault(require("../../Model/JobSeeker"));
const JobApplication_1 = __importDefault(require("../../Model/JobApplication"));
const ErrorHandler_1 = require("../../Lib/Utils/ErrorHandler");
const mongoose_1 = __importDefault(require("mongoose"));
const password_hash_1 = __importDefault(require("password-hash"));
const ResponseCode_1 = require("../../Lib/Utils/ResponseCode");
const Dropdown_1 = __importDefault(require("../../Model/Dropdown"));
const EmailService_1 = require("../../Lib/Utils/EmailService");
const CreateJobSeekerProfile = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c, _d;
    try {
        const plainPassword = typeof ((_a = req.body) === null || _a === void 0 ? void 0 : _a.password) === 'string' && req.body.password.trim().length > 0
            ? req.body.password
            : '123456';
        const jobSeekerData = Object.assign({}, req.body);
        if (plainPassword) {
            jobSeekerData.password = password_hash_1.default.generate(plainPassword, { saltLength: 10 });
        }
        if (req.User) {
            jobSeekerData.addedBy = (_b = req.User) === null || _b === void 0 ? void 0 : _b._id;
        }
        jobSeekerData.status = 'active';
        const newJobSeeker = new JobSeeker_1.default(jobSeekerData);
        const savedProfile = yield newJobSeeker.save();
        const savedProfileObject = savedProfile.toObject();
        delete savedProfileObject.password;
        const createdByRole = (_c = req.User) === null || _c === void 0 ? void 0 : _c.role;
        const jobSeekerEmail = typeof jobSeekerData.email === 'string' && jobSeekerData.email.trim().length > 0
            ? jobSeekerData.email.trim()
            : undefined;
        console.log("Before sending email");
        console.log(jobSeekerEmail);
        console.log(plainPassword);
        console.log(createdByRole);
        if (createdByRole === 'recruiter' && jobSeekerEmail && plainPassword) {
            // if (jobSeekerEmail && plainPassword) {
            const portalName = (_d = process.env.APP_NAME) !== null && _d !== void 0 ? _d : 'Job Portal';
            const subject = `Your ${portalName} account has been created`;
            const htmlBody = `
                <div style="font-family: Arial, sans-serif; line-height: 1.6;">
                    <h2 style="margin-bottom: 16px;">Welcome to ${portalName}</h2>
                    <p>A recruiter has created an account for you on ${portalName}.</p>
                    <p><strong>Login Email:</strong> ${jobSeekerEmail}</p>
                    <p><strong>Temporary Password:</strong> ${plainPassword}</p>
                    <p style="margin-top: 16px;">Please sign in and change your password after your first login.</p>
                    <p style="margin-top: 24px;">Regards,<br/>${portalName} Team</p>
                </div>
            `;
            const textBody = [
                `Welcome to ${portalName}.`,
                'A recruiter has created an account for you.',
                `Login Email: ${jobSeekerEmail}`,
                `Temporary Password: ${plainPassword}`,
                'Please sign in and change your password after your first login.'
            ].join('\n');
            try {
                yield (0, EmailService_1.sendEmail)({
                    to: jobSeekerEmail,
                    subject,
                    htmlBody,
                    textBody
                });
            }
            catch (error) {
                const message = error instanceof EmailService_1.EmailServiceError
                    ? error.message
                    : error instanceof Error
                        ? error.message
                        : 'Unknown error';
                console.error('Failed to send job seeker credentials email:', message);
            }
        }
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
            status: true,
            data: savedProfileObject,
            message: 'Successfully Created Job Seeker Profile'
        });
    }
    catch (error) {
        (0, ErrorHandler_1.dbError)(error, res);
    }
});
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
    return skills.map(skill => {
        const dropdownSkill = dropdownSkillMap.get(skill);
        console.log(dropdownSkill);
        return dropdownSkill;
    });
});
const getAllJobSeekers = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const page = parseInt(req.query.page || '1');
        const limit = parseInt(req.query.limit || '20');
        const skip = (page - 1) * limit;
        // Build filter
        const filter = {};
        // Status filter
        if (req.query.status) {
            filter.status = req.query.status;
        }
        // Verification filter
        if (req.query.isVerified !== undefined) {
            filter.isVerified = req.query.isVerified;
        }
        // Gender filter
        if (req.query.gender) {
            filter.gender = req.query.gender;
        }
        // Working status filter
        if (req.query.currentWorkingStatus) {
            filter.currentWorkingStatus = req.query.currentWorkingStatus;
        }
        // Signup stage filter
        if (req.query.signupStage) {
            filter.currentStage = req.query.signupStage;
        }
        // Experience range filter
        if (req.query.experienceRange) {
            const [minExp, maxExp] = req.query.experienceRange.split('-');
            if (maxExp) {
                filter.totalExperience = {
                    $gte: parseInt(minExp),
                    $lte: parseInt(maxExp)
                };
            }
            else {
                // For ranges like "5+"
                filter.totalExperience = { $gte: parseInt(minExp) };
            }
        }
        // Salary range filter
        if (req.query.salaryRange) {
            const [minSalary, maxSalary] = req.query.salaryRange.split('-');
            if (maxSalary) {
                filter.expectedSalary = {
                    $gte: parseInt(minSalary),
                    $lte: parseInt(maxSalary)
                };
            }
            else {
                // For ranges like "100000+"
                filter.expectedSalary = { $gte: parseInt(minSalary) };
            }
        }
        // Skills filter
        if (req.query.skills) {
            const skillsArray = req.query.skills.split(',').map(skill => skill.trim());
            filter.skills = { $in: skillsArray };
        }
        // Build $or conditions for location and search
        const orConditions = [];
        // Location filter
        if (req.query.location) {
            orConditions.push({ 'currentAddress.city': { $regex: req.query.location, $options: 'i' } }, { 'permanentAddress.city': { $regex: req.query.location, $options: 'i' } }, { 'preferredLocation': { $regex: req.query.location, $options: 'i' } });
        }
        // Search functionality
        if (req.query.search) {
            const searchRegex = { $regex: req.query.search, $options: 'i' };
            orConditions.push({ name: searchRegex }, { email: searchRegex }, { about: searchRegex }, { skills: searchRegex }, { roleLookingFor: searchRegex }, { currentIndustry: searchRegex }, { areaOfExpertise: searchRegex }, { functionalArea: searchRegex });
        }
        // Apply $or conditions if any exist
        if (orConditions.length > 0) {
            filter.$or = orConditions;
        }
        // Sort functionality
        let sort = { createdAt: -1 };
        if (req.query.sortBy && req.query.sortOrder) {
            const sortField = req.query.sortBy;
            const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;
            sort = { [sortField]: sortOrder };
        }
        // Execute query
        const jobSeekers = yield JobSeeker_1.default.find(filter)
            .select('-password -__v')
            .sort(sort)
            .skip(skip)
            .limit(limit);
        // Get total count
        const total = yield JobSeeker_1.default.countDocuments(filter);
        // Format response
        const formattedJobSeekers = jobSeekers.map(jobSeeker => {
            var _a, _b;
            return ({
                _id: jobSeeker._id.toString(),
                name: jobSeeker.name,
                email: jobSeeker.email,
                profilePicture: jobSeeker.profilePicture,
                phone: jobSeeker.phone,
                about: jobSeeker.about,
                skills: normalizeSkills(jobSeeker.skills),
                experienceDetails: jobSeeker.experienceDetails,
                education: jobSeeker.education,
                certifications: jobSeeker.certifications,
                signupProgress: jobSeeker.signupProgress,
                completedStages: jobSeeker.completedStages,
                currentStage: jobSeeker.currentStage,
                status: jobSeeker.status,
                isVerified: jobSeeker.isVerified,
                totalExperience: jobSeeker.totalExperience,
                expectedSalary: jobSeeker.expectedSalary,
                currentSalary: jobSeeker.currentSalary,
                gender: jobSeeker.gender,
                currentWorkingStatus: jobSeeker.currentWorkingStatus,
                preferredLocation: jobSeeker.preferredLocation,
                createdAt: ((_a = jobSeeker.createdAt) === null || _a === void 0 ? void 0 : _a.toISOString()) || new Date().toISOString(),
                updatedAt: ((_b = jobSeeker.updatedAt) === null || _b === void 0 ? void 0 : _b.toISOString()) || new Date().toISOString()
            });
        });
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
            status: true,
            data: {
                jobSeekers: formattedJobSeekers,
                pagination: {
                    currentPage: page,
                    totalPages: Math.ceil(total / limit),
                    totalJobSeekers: total,
                    hasNextPage: page < Math.ceil(total / limit),
                    hasPrevPage: page > 1,
                    limit: limit
                },
                filters: {
                    status: req.query.status,
                    search: req.query.search,
                    sortBy: req.query.sortBy,
                    sortOrder: req.query.sortOrder,
                    signupStage: req.query.signupStage,
                    isVerified: req.query.isVerified,
                    gender: req.query.gender,
                    currentWorkingStatus: req.query.currentWorkingStatus,
                    experienceRange: req.query.experienceRange,
                    salaryRange: req.query.salaryRange,
                    location: req.query.location,
                    skills: req.query.skills
                }
            },
            message: 'Job seekers retrieved successfully'
        });
    }
    catch (error) {
        (0, ErrorHandler_1.dbError)(error, res);
    }
});
const getJobSeekerProfile = (req, res) => {
    var _a, _b;
    JobSeeker_1.default.aggregate([
        {
            $match: {
                _id: (_a = new mongoose_1.default.Types.ObjectId(req.params.id)) !== null && _a !== void 0 ? _a : new mongoose_1.default.Types.ObjectId((_b = req.User) === null || _b === void 0 ? void 0 : _b._id)
            }
        },
        {
            $project: {
                __v: 0,
                password: 0,
                createdAt: 0,
                updatedAt: 0
            }
        }
    ])
        .then((result) => __awaiter(void 0, void 0, void 0, function* () {
        if (result.length === 0) {
            res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Job Seeker Profile Not Found'
            });
            return;
        }
        result[0].skills = yield normalizeSkills(result[0].skills);
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
            status: true,
            data: result[0],
            message: 'Successfully Retrieved Job Seeker Profile'
        });
    }))
        .catch((error) => {
        (0, ErrorHandler_1.dbError)(error, res);
    });
};
const updateJobSeekerProfile = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const updatedProfile = yield JobSeeker_1.default.findByIdAndUpdate({ _id: new mongoose_1.default.Types.ObjectId(req.params.id) }, { $set: req.body }, { new: true, runValidators: true }).select('-password -__v -createdAt -updatedAt');
        if (!updatedProfile) {
            res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Job Seeker Profile Not Found'
            });
            return;
        }
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
            status: true,
            data: updatedProfile,
            message: 'Successfully Updated Job Seeker Profile'
        });
    }
    catch (error) {
        (0, ErrorHandler_1.dbError)(error, res);
    }
});
// Get jobseekers created by specific recruiter with application filtering
const getRecruiterJobSeekers = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const page = parseInt(req.query.page || '1');
        const limit = parseInt(req.query.limit || '20');
        const skip = (page - 1) * limit;
        // Get recruiter ID from middleware
        const recruiterId = (_a = req.User) === null || _a === void 0 ? void 0 : _a._id;
        if (!recruiterId) {
            res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
                status: false,
                message: 'Recruiter not authenticated'
            });
            return;
        }
        // Build filter - only jobseekers created by this recruiter
        const filter = {
            addedBy: new mongoose_1.default.Types.ObjectId(recruiterId)
        };
        // Status filter
        if (req.query.status) {
            filter.status = req.query.status;
        }
        // Verification filter
        if (req.query.isVerified !== undefined) {
            filter.isVerified = req.query.isVerified;
        }
        // Gender filter
        if (req.query.gender) {
            filter.gender = req.query.gender;
        }
        // Working status filter
        if (req.query.currentWorkingStatus) {
            filter.currentWorkingStatus = req.query.currentWorkingStatus;
        }
        // Signup stage filter
        if (req.query.signupStage) {
            filter.currentStage = req.query.signupStage;
        }
        // Experience range filter
        if (req.query.experienceRange) {
            const [minExp, maxExp] = req.query.experienceRange.split('-');
            if (maxExp) {
                filter.totalExperience = {
                    $gte: parseInt(minExp),
                    $lte: parseInt(maxExp)
                };
            }
            else {
                // For ranges like "5+"
                filter.totalExperience = { $gte: parseInt(minExp) };
            }
        }
        // Salary range filter
        if (req.query.salaryRange) {
            const [minSalary, maxSalary] = req.query.salaryRange.split('-');
            if (maxSalary) {
                filter.expectedSalary = {
                    $gte: parseInt(minSalary),
                    $lte: parseInt(maxSalary)
                };
            }
            else {
                // For ranges like "100000+"
                filter.expectedSalary = { $gte: parseInt(minSalary) };
            }
        }
        // Skills filter
        if (req.query.skills) {
            const skillsArray = req.query.skills.split(',').map(skill => skill.trim());
            filter.skills = { $in: skillsArray };
        }
        // Build $or conditions for location and search
        const orConditions = [];
        // Location filter
        if (req.query.location) {
            orConditions.push({ 'currentAddress.city': { $regex: req.query.location, $options: 'i' } }, { 'permanentAddress.city': { $regex: req.query.location, $options: 'i' } }, { 'preferredLocation': { $regex: req.query.location, $options: 'i' } });
        }
        // Search functionality
        if (req.query.search) {
            const searchRegex = { $regex: req.query.search, $options: 'i' };
            orConditions.push({ name: searchRegex }, { email: searchRegex }, { about: searchRegex }, { skills: searchRegex }, { roleLookingFor: searchRegex }, { currentIndustry: searchRegex }, { areaOfExpertise: searchRegex }, { functionalArea: searchRegex });
        }
        // Apply $or conditions if any exist
        if (orConditions.length > 0) {
            filter.$or = orConditions;
        }
        // Application filtering logic
        let jobSeekerIds = [];
        if (req.query.excludeAppliedForJob) {
            // Get jobseekers who have NOT applied for the specific job
            const jobId = new mongoose_1.default.Types.ObjectId(req.query.excludeAppliedForJob);
            const appliedJobSeekers = yield JobApplication_1.default.find({
                jobId: jobId,
                isActive: true
            }).distinct('applicantId');
            // Convert to ObjectIds
            const appliedJobSeekerIds = appliedJobSeekers.map(id => new mongoose_1.default.Types.ObjectId(id));
            // Exclude these jobseekers from the main query
            filter._id = { $nin: appliedJobSeekerIds };
        }
        else if (req.query.showOnlyApplied && req.query.excludeAppliedForJob) {
            // Get jobseekers who HAVE applied for the specific job
            const jobId = new mongoose_1.default.Types.ObjectId(req.query.excludeAppliedForJob);
            const appliedJobSeekers = yield JobApplication_1.default.find({
                jobId: jobId,
                isActive: true
            }).distinct('applicantId');
            // Convert to ObjectIds
            const appliedJobSeekerIds = appliedJobSeekers.map(id => new mongoose_1.default.Types.ObjectId(id));
            // Only include these jobseekers in the main query
            filter._id = { $in: appliedJobSeekerIds };
        }
        // Sort functionality
        let sort = { createdAt: -1 };
        if (req.query.sortBy && req.query.sortOrder) {
            const sortField = req.query.sortBy;
            const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;
            sort = { [sortField]: sortOrder };
        }
        // Execute query
        const jobSeekers = yield JobSeeker_1.default.find(filter)
            .select('-password -__v')
            .sort(sort)
            .skip(skip)
            .limit(limit);
        // Get total count
        const total = yield JobSeeker_1.default.countDocuments(filter);
        // Format response
        const formattedJobSeekers = yield Promise.all(jobSeekers.map((jobSeeker) => __awaiter(void 0, void 0, void 0, function* () {
            var _a, _b;
            return ({
                _id: jobSeeker._id.toString(),
                name: jobSeeker.name,
                email: jobSeeker.email,
                profilePicture: jobSeeker.profilePicture,
                phone: jobSeeker.phone,
                about: jobSeeker.about,
                skills: yield normalizeSkills(jobSeeker.skills),
                experienceDetails: jobSeeker.experienceDetails,
                education: jobSeeker.education,
                certifications: jobSeeker.certifications,
                signupProgress: jobSeeker.signupProgress,
                completedStages: jobSeeker.completedStages,
                currentStage: jobSeeker.currentStage,
                status: jobSeeker.status,
                isVerified: jobSeeker.isVerified,
                totalExperience: jobSeeker.totalExperience,
                expectedSalary: jobSeeker.expectedSalary,
                currentSalary: jobSeeker.currentSalary,
                gender: jobSeeker.gender,
                currentWorkingStatus: jobSeeker.currentWorkingStatus,
                preferredLocation: jobSeeker.preferredLocation,
                // Address information
                currentAddress: jobSeeker.currentAddress || null,
                permanentAddress: jobSeeker.permanentAddress || null,
                createdAt: ((_a = jobSeeker.createdAt) === null || _a === void 0 ? void 0 : _a.toISOString()) || new Date().toISOString(),
                updatedAt: ((_b = jobSeeker.updatedAt) === null || _b === void 0 ? void 0 : _b.toISOString()) || new Date().toISOString()
            });
        })));
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
            status: true,
            data: {
                jobSeekers: formattedJobSeekers,
                pagination: {
                    currentPage: page,
                    totalPages: Math.ceil(total / limit),
                    totalJobSeekers: total,
                    hasNextPage: page < Math.ceil(total / limit),
                    hasPrevPage: page > 1,
                    limit: limit
                },
                filters: {
                    status: req.query.status,
                    search: req.query.search,
                    sortBy: req.query.sortBy,
                    sortOrder: req.query.sortOrder,
                    signupStage: req.query.signupStage,
                    isVerified: req.query.isVerified,
                    gender: req.query.gender,
                    currentWorkingStatus: req.query.currentWorkingStatus,
                    experienceRange: req.query.experienceRange,
                    salaryRange: req.query.salaryRange,
                    location: req.query.location,
                    skills: req.query.skills,
                    excludeAppliedForJob: req.query.excludeAppliedForJob,
                    showOnlyApplied: req.query.showOnlyApplied
                }
            },
            message: 'Recruiter job seekers retrieved successfully'
        });
    }
    catch (error) {
        console.error('Error in getRecruiterJobSeekers:', error);
        (0, ErrorHandler_1.dbError)(error, res);
    }
});
const JobSeekerController = {
    getJobSeekerProfile,
    updateJobSeekerProfile,
    CreateJobSeekerProfile,
    getAllJobSeekers,
    getRecruiterJobSeekers
};
exports.default = JobSeekerController;

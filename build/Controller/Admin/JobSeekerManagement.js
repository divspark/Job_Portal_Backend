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
const ErrorHandler_1 = require("../../Lib/Utils/ErrorHandler");
const ResponseCode_1 = require("../../Lib/Utils/ResponseCode");
const JobSeeker_1 = __importDefault(require("../../Model/JobSeeker"));
const JobApplication_1 = __importDefault(require("../../Model/JobApplication"));
const Dropdown_1 = __importDefault(require("../../Model/Dropdown"));
// Helper function to format job seeker response
const formatJobSeekerResponse = (jobSeeker) => ({
    _id: jobSeeker._id.toString(),
    name: jobSeeker.name,
    email: jobSeeker.email,
    profilePicture: jobSeeker.profilePicture,
    dob: jobSeeker.dob ? jobSeeker.dob.toISOString() : undefined,
    phone: jobSeeker.phone,
    about: jobSeeker.about,
    // Address
    currentAddress: jobSeeker.currentAddress,
    permanentAddress: jobSeeker.permanentAddress,
    // Personal
    gender: jobSeeker.gender,
    maritalStatus: jobSeeker.maritalStatus,
    // Work Status
    currentWorkingStatus: jobSeeker.currentWorkingStatus,
    noticePeriod: jobSeeker.noticePeriod,
    resume: jobSeeker.resume,
    // Education & Experience
    education: jobSeeker.education || [],
    experienceDetails: jobSeeker.experienceDetails || [],
    // Skills & Preferences
    skills: jobSeeker.skills || [],
    sectorPreference: jobSeeker.sectorPreference || [],
    totalExperience: jobSeeker.totalExperience,
    totalExperienceInMonth: jobSeeker.totalExperienceInMonth,
    currentSalary: jobSeeker.currentSalary,
    expectedSalary: jobSeeker.expectedSalary,
    // Job Preferences
    roleLookingFor: jobSeeker.roleLookingFor,
    currentIndustry: jobSeeker.currentIndustry,
    areaOfExpertise: jobSeeker.areaOfExpertise,
    functionalArea: jobSeeker.functionalArea,
    preferredLocation: jobSeeker.preferredLocation,
    ctc: jobSeeker.ctc,
    expectedCtc: jobSeeker.expectedCtc,
    // Certifications
    certifications: jobSeeker.certifications || [],
    // Team Management
    handelTeams: jobSeeker.handelTeams,
    handelTeamExperience: jobSeeker.handelTeamExperience,
    // Additional Preferences
    willingToWork6Days: jobSeeker.willingToWork6Days,
    willingToRelocate: jobSeeker.willingToRelocate,
    relocationPreference: jobSeeker.relocationPreference,
    joinInStartup: jobSeeker.joinInStartup,
    isDifferentlyAbled: jobSeeker.isDifferentlyAbled,
    hasMedicalProblem: jobSeeker.hasMedicalProblem,
    medicalProblemDetails: jobSeeker.medicalProblemDetails,
    willingToTravel: jobSeeker.willingToTravel,
    // Languages
    languages: jobSeeker.languages || [],
    // Progress
    signupProgress: jobSeeker.signupProgress || 0,
    completedStages: jobSeeker.completedStages || [],
    currentStage: jobSeeker.currentStage || 1,
    status: jobSeeker.status || 'pending',
    isVerified: jobSeeker.isVerified || false,
    createdAt: jobSeeker.createdAt.toISOString(),
    updatedAt: jobSeeker.updatedAt.toISOString()
});
// Get All JobSeekers List
const getAllJobSeekers = (req, res) => {
    var _a;
    const currentAdmin = req.User;
    // Check if current admin has jobseeker-management feature
    if (!currentAdmin || !((_a = currentAdmin.allowedFeatures) === null || _a === void 0 ? void 0 : _a.includes('jobseeker-management'))) {
        res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
            status: false,
            message: 'You do not have permission to access job seeker management'
        });
        return;
    }
    const page = parseInt(String(req.query.page || '1')) || 1;
    const limit = parseInt(String(req.query.limit || '10')) || 10;
    const skip = (page - 1) * limit;
    // Build filter query
    const filter = {};
    // Status filter - default to 'active' if not specified
    if (req.query.status) {
        filter.status = req.query.status;
    }
    else {
        // Default to active status if not specified
        // filter.status = 'active';
    }
    // Signup stage filter
    if (req.query.signupStage) {
        filter.currentStage = req.query.signupStage;
    }
    // Verification filter - handle both 'isVerified' and 'Verified' parameters
    // if (req.query.isVerified !== undefined) {
    //     filter.isVerified = String(req.query.isVerified) === 'true';
    // } else if ((req.query as any).Verified !== undefined) {
    //     filter.isVerified = String((req.query as any).Verified) === 'true';
    // }
    // Search filter
    if (req.query.search) {
        filter.$or = [
            { name: { $regex: req.query.search, $options: 'i' } },
            { email: { $regex: req.query.search, $options: 'i' } }
        ];
    }
    // Debug logging
    console.log('🔍 DEBUG: JobSeeker List Query:', {
        query: req.query,
        filter: filter
    });
    // Debug: Check for recruiter-created job seekers
    JobSeeker_1.default.find({
        status: 'active',
        addedBy: { $exists: true, $ne: null }
    })
        .limit(5)
        .then((recruiterCreated) => {
        console.log('🔍 DEBUG: Recruiter-created job seekers:', {
            count: recruiterCreated.length,
            sample: recruiterCreated.map(js => ({
                _id: js._id.toString(),
                name: js.name,
                email: js.email,
                status: js.status,
                isVerified: js.isVerified,
                addedBy: js.addedBy
            }))
        });
    })
        .catch((error) => {
        console.error('Error checking recruiter-created job seekers:', error);
    });
    // Build sort query
    const sortBy = req.query.sortBy || 'createdAt';
    const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;
    const sort = {};
    sort[sortBy] = sortOrder;
    Promise.all([
        JobSeeker_1.default.find(filter)
            .sort(sort)
            .skip(skip)
            .limit(limit),
        JobSeeker_1.default.countDocuments(filter)
    ])
        .then(([jobSeekers, totalJobSeekers]) => {
        console.log('🔍 DEBUG: Found job seekers:', {
            total: totalJobSeekers,
            returned: jobSeekers.length,
            sample: jobSeekers.slice(0, 3).map(js => ({
                _id: js._id.toString(),
                name: js.name,
                email: js.email,
                status: js.status,
                isVerified: js.isVerified,
                addedBy: js.addedBy
            }))
        });
        const totalPages = Math.ceil(totalJobSeekers / limit);
        const response = {
            status: true,
            message: 'Job seekers retrieved successfully',
            data: {
                jobSeekers: jobSeekers.map(formatJobSeekerResponse),
                pagination: {
                    currentPage: page,
                    totalPages,
                    totalJobSeekers,
                    hasNextPage: page < totalPages,
                    hasPrevPage: page > 1
                }
            }
        };
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json(response);
    })
        .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
};
// Get JobSeeker Statistics
const getJobSeekerStats = (req, res) => {
    var _a;
    const currentAdmin = req.User;
    // Check if current admin has jobseeker-management feature
    if (!currentAdmin || !((_a = currentAdmin.allowedFeatures) === null || _a === void 0 ? void 0 : _a.includes('jobseeker-management'))) {
        res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
            status: false,
            message: 'You do not have permission to access job seeker management'
        });
        return;
    }
    Promise.all([
        JobSeeker_1.default.countDocuments(),
        JobSeeker_1.default.countDocuments({ status: 'active' }),
        JobSeeker_1.default.countDocuments({ status: 'inactive' }),
        JobSeeker_1.default.countDocuments({ status: 'pending' }),
        JobSeeker_1.default.countDocuments({ status: 'blocked' }),
        JobSeeker_1.default.countDocuments({ isVerified: true }),
        JobSeeker_1.default.countDocuments({ isVerified: false }),
        JobSeeker_1.default.countDocuments({ currentStage: 1 }),
        JobSeeker_1.default.countDocuments({ currentStage: 2 }),
        JobSeeker_1.default.countDocuments({ currentStage: 3 }),
        JobSeeker_1.default.countDocuments({ currentStage: 4 }),
        JobSeeker_1.default.countDocuments({ currentStage: 5 }),
        JobSeeker_1.default.countDocuments({ signupProgress: 100 }),
        JobSeeker_1.default.find()
            .sort({ createdAt: -1 })
            .limit(5)
    ])
        .then(([totalJobSeekers, activeJobSeekers, inactiveJobSeekers, pendingJobSeekers, blockedJobSeekers, verifiedJobSeekers, unverifiedJobSeekers, stage1, stage2, stage3, stage4, stage5, completed, recentRegistrations]) => {
        const response = {
            status: true,
            message: 'Job seeker statistics retrieved successfully',
            data: {
                totalJobSeekers,
                activeJobSeekers,
                inactiveJobSeekers,
                pendingJobSeekers,
                blockedJobSeekers,
                verifiedJobSeekers,
                unverifiedJobSeekers,
                stageDistribution: {
                    stage1,
                    stage2,
                    stage3,
                    stage4,
                    stage5,
                    completed
                },
                recentRegistrations: recentRegistrations.map(formatJobSeekerResponse)
            }
        };
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json(response);
    })
        .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
};
// Get Single JobSeeker Details
const getJobSeekerById = (req, res) => {
    var _a;
    const currentAdmin = req.User;
    // Check if current admin has jobseeker-management feature
    if (!currentAdmin || !((_a = currentAdmin.allowedFeatures) === null || _a === void 0 ? void 0 : _a.includes('jobseeker-management'))) {
        res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
            status: false,
            message: 'You do not have permission to access job seeker management'
        });
        return;
    }
    const jobSeekerId = req.params.id;
    JobSeeker_1.default.findById(jobSeekerId)
        .populate('sectorPreference')
        .then((jobSeeker) => __awaiter(void 0, void 0, void 0, function* () {
        if (!jobSeeker) {
            res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Job seeker not found'
            });
            return;
        }
        // Get job application statistics for this job seeker
        const applicationStats = yield JobApplication_1.default.aggregate([
            {
                $match: {
                    jobSeekerId: new mongoose_1.default.Types.ObjectId(jobSeekerId),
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
                    accepted: {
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
        const appStats = applicationStats[0] || {
            totalApplications: 0,
            pending: 0,
            shortlisted: 0,
            interviewScheduled: 0,
            interviewCompleted: 0,
            offered: 0,
            accepted: 0,
            rejected: 0,
            hold: 0
        };
        // Fetch dropdown document for skills
        const skillsDropdown = yield Dropdown_1.default.findOne({ dropdownId: 'skills' });
        let jobSeekerData = typeof jobSeeker.toObject === 'function' ? jobSeeker.toObject() : jobSeeker;
        if (skillsDropdown) {
            const jobSeekerSkillIds = (jobSeekerData.skills || []).map((id) => id.toString());
            const resolvedSkills = skillsDropdown.values.filter((val) => {
                const valueId = val === null || val === void 0 ? void 0 : val._id;
                if (!valueId) {
                    return false;
                }
                return jobSeekerSkillIds.includes(valueId.toString());
            });
            jobSeekerData = Object.assign(Object.assign({}, jobSeekerData), { skills: resolvedSkills });
        }
        const response = {
            status: true,
            message: 'Job seeker retrieved successfully',
            data: Object.assign(Object.assign({}, formatJobSeekerResponse(jobSeekerData)), { 
                // Application statistics
                totalApplications: appStats.totalApplications, acceptedApplications: appStats.accepted, rejectedApplications: appStats.rejected, holdUnderReview: appStats.pending, 
                // Detailed stats
                applicationStats: {
                    total: appStats.totalApplications,
                    pending: appStats.pending,
                    shortlisted: appStats.shortlisted,
                    interviewScheduled: appStats.interviewScheduled,
                    interviewCompleted: appStats.interviewCompleted,
                    offered: appStats.offered,
                    accepted: appStats.accepted,
                    rejected: appStats.rejected,
                    hold: appStats.hold
                } })
        };
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json(response);
    }))
        .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
};
const JobSeekerManagementController = {
    getAllJobSeekers,
    getJobSeekerStats,
    getJobSeekerById
};
exports.default = JobSeekerManagementController;

import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { InputValidator, dbError } from '../../Lib/Utils/ErrorHandler';
import { ResponseCode } from '../../Lib/Utils/ResponseCode';
import { Res } from '../../Lib/DataTypes/Common';
import JobSeekerModel from '../../Model/JobSeeker';
import JobApplicationModel from '../../Model/JobApplication';
import DropdownModel from '../../Model/Dropdown';

// JobSeeker List Request Interface
interface JobSeekerListRequest {
    page?: number;
    limit?: number;
    status?: 'active' | 'inactive' | 'blocked' | 'pending';
    search?: string;
    sortBy?: 'createdAt' | 'lastLoginAt' | 'firstName' | 'signupProgress';
    sortOrder?: 'asc' | 'desc';
    signupStage?: number;
    isVerified?: boolean;
    Verified?: string; // Support for 'Verified' parameter
}

// JobSeeker Response Interface
interface JobSeekerResponse {
    _id: string;
    name?: string;
    email: string;
    profilePicture?: string;
    dob?: string;
    phone?: {
        number: string;
        countryCode: string;
    };
    about?: string;
    
    // Address
    currentAddress?: {
        address?: string;
        city?: string;
        state?: string;
        pincode?: string;
    };
    permanentAddress?: {
        address?: string;
        city?: string;
        state?: string;
        pincode?: string;
    };
    
    // Personal
    gender?: string;
    maritalStatus?: string;
    
    // Work Status
    currentWorkingStatus?: string;
    noticePeriod?: number;
    resume?: string;
    
    // Education & Experience
    education?: any[];
    experienceDetails?: any[];
    
    // Skills & Preferences
    skills?: string[];
    sectorPreference?: any[];
    totalExperience?: number;
    totalExperienceInMonth?: number;
    currentSalary?: number;
    expectedSalary?: number;
    
    // Job Preferences
    roleLookingFor?: string;
    currentIndustry?: string;
    areaOfExpertise?: string;
    functionalArea?: string;
    preferredLocation?: string;
    ctc?: number;
    expectedCtc?: number;
    
    // Certifications
    certifications?: any[];
    
    // Team Management
    handelTeams?: boolean;
    handelTeamExperience?: number;
    
    // Additional Preferences
    willingToWork6Days?: boolean;
    willingToRelocate?: boolean;
    relocationPreference?: string;
    joinInStartup?: boolean;
    isDifferentlyAbled?: boolean;
    hasMedicalProblem?: boolean;
    medicalProblemDetails?: string;
    willingToTravel?: boolean;
    
    // Languages
    languages?: Array<{ language?: string }>;
    
    // Progress
    signupProgress: number;
    completedStages: number[];
    currentStage: number;
    status: string;
    isVerified: boolean;
    createdAt: string;
    updatedAt: string;
}

// JobSeeker List Response Interface
interface JobSeekerListResponse {
    jobSeekers: JobSeekerResponse[];
    pagination: {
        currentPage: number;
        totalPages: number;
        totalJobSeekers: number;
        hasNextPage: boolean;
        hasPrevPage: boolean;
    };
}

// JobSeeker Stats Response Interface
interface JobSeekerStatsResponse {
    totalJobSeekers: number;
    activeJobSeekers: number;
    inactiveJobSeekers: number;
    pendingJobSeekers: number;
    blockedJobSeekers: number;
    verifiedJobSeekers: number;
    unverifiedJobSeekers: number;
    stageDistribution: {
        stage1: number;
        stage2: number;
        stage3: number;
        stage4: number;
        stage5: number;
        completed: number;
    };
    recentRegistrations: JobSeekerResponse[];
}

// Helper function to format job seeker response
const formatJobSeekerResponse = (jobSeeker: any): JobSeekerResponse => ({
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
const getAllJobSeekers = (
    req: Request<any, any, any, JobSeekerListRequest>,
    res: Response<Res<JobSeekerListResponse>>
): void => {
    const currentAdmin = req.User;
    
    // Check if current admin has jobseeker-management feature
    if (!currentAdmin || !currentAdmin.allowedFeatures?.includes('jobseeker-management')) {
        res.status(ResponseCode.AUTH_ERROR).json({
            status: false,
            message: 'You do not have permission to access job seeker management'
        });
        return;
    }

    const page = parseInt(String(req.query.page || '1')) || 1;
    const limit = parseInt(String(req.query.limit || '10')) || 10;
    const skip = (page - 1) * limit;

    // Build filter query
    const filter: any = {};
    
    // Status filter - default to 'active' if not specified
    if (req.query.status) {
        filter.status = req.query.status;
    } else {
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
    JobSeekerModel.find({ 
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
    const sort: any = {};
    sort[sortBy] = sortOrder;

    Promise.all([
        JobSeekerModel.find(filter)
            .sort(sort)
            .skip(skip)
            .limit(limit),
        JobSeekerModel.countDocuments(filter)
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
            
            const response: Res<JobSeekerListResponse> = {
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
            res.status(ResponseCode.SUCCESS).json(response);
        })
        .catch((error) => dbError(error, res));
};

// Get JobSeeker Statistics
const getJobSeekerStats = (
    req: Request,
    res: Response<Res<JobSeekerStatsResponse>>
): void => {
    const currentAdmin = req.User;
    
    // Check if current admin has jobseeker-management feature
    if (!currentAdmin || !currentAdmin.allowedFeatures?.includes('jobseeker-management')) {
        res.status(ResponseCode.AUTH_ERROR).json({
            status: false,
            message: 'You do not have permission to access job seeker management'
        });
        return;
    }

    Promise.all([
        JobSeekerModel.countDocuments(),
        JobSeekerModel.countDocuments({ status: 'active' }),
        JobSeekerModel.countDocuments({ status: 'inactive' }),
        JobSeekerModel.countDocuments({ status: 'pending' }),
        JobSeekerModel.countDocuments({ status: 'blocked' }),
        JobSeekerModel.countDocuments({ isVerified: true }),
        JobSeekerModel.countDocuments({ isVerified: false }),
        JobSeekerModel.countDocuments({ currentStage: 1 }),
        JobSeekerModel.countDocuments({ currentStage: 2 }),
        JobSeekerModel.countDocuments({ currentStage: 3 }),
        JobSeekerModel.countDocuments({ currentStage: 4 }),
        JobSeekerModel.countDocuments({ currentStage: 5 }),
        JobSeekerModel.countDocuments({ signupProgress: 100 }),
        JobSeekerModel.find()
            .sort({ createdAt: -1 })
            .limit(5)
    ])
        .then(([
            totalJobSeekers,
            activeJobSeekers,
            inactiveJobSeekers,
            pendingJobSeekers,
            blockedJobSeekers,
            verifiedJobSeekers,
            unverifiedJobSeekers,
            stage1,
            stage2,
            stage3,
            stage4,
            stage5,
            completed,
            recentRegistrations
        ]) => {
            const response: Res<JobSeekerStatsResponse> = {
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
            res.status(ResponseCode.SUCCESS).json(response);
        })
        .catch((error) => dbError(error, res));
};

// Get Single JobSeeker Details
const getJobSeekerById = (
    req: Request<{ id: string }>,
    res: Response<Res<any>>
): void => {
    const currentAdmin = req.User;
    
    // Check if current admin has jobseeker-management feature
    if (!currentAdmin || !currentAdmin.allowedFeatures?.includes('jobseeker-management')) {
        res.status(ResponseCode.AUTH_ERROR).json({
            status: false,
            message: 'You do not have permission to access job seeker management'
        });
        return;
    }

    const jobSeekerId = req.params.id;

    JobSeekerModel.findById(jobSeekerId)
        .populate('sectorPreference')
        .then(async (jobSeeker) => {
            if (!jobSeeker) {
                res.status(ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Job seeker not found'
                });
                return;
            }

            // Get job application statistics for this job seeker
            const applicationStats = await JobApplicationModel.aggregate([
                {
                    $match: {
                        jobSeekerId: new mongoose.Types.ObjectId(jobSeekerId),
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
            const skillsDropdown = await DropdownModel.findOne({ dropdownId: 'skills' });

            let jobSeekerData: any =
                typeof (jobSeeker as any).toObject === 'function' ? jobSeeker.toObject() : jobSeeker;

            if (skillsDropdown) {
                const jobSeekerSkillIds = (jobSeekerData.skills || []).map((id: any) => id.toString());
                const resolvedSkills = skillsDropdown.values.filter((val) => {
                    const valueId = val?._id;
                    if (!valueId) {
                        return false;
                    }
                    return jobSeekerSkillIds.includes(valueId.toString());
                });

                jobSeekerData = {
                    ...jobSeekerData,
                    skills: resolvedSkills
                };
            }

            const response = {
                status: true,
                message: 'Job seeker retrieved successfully',
                data: {
                    ...formatJobSeekerResponse(jobSeekerData),
                    // Application statistics
                    totalApplications: appStats.totalApplications,
                    acceptedApplications: appStats.accepted,
                    rejectedApplications: appStats.rejected,
                    holdUnderReview: appStats.pending,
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
                    }
                }
            };
            res.status(ResponseCode.SUCCESS).json(response);
        })
        .catch((error) => dbError(error, res));
};

const JobSeekerManagementController = {
    getAllJobSeekers,
    getJobSeekerStats,
    getJobSeekerById
};

export default JobSeekerManagementController;
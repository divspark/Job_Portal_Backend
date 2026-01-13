import { Request, Response } from 'express';
import JobSeekerModel from '../../Model/JobSeeker';
import JobApplicationModel from '../../Model/JobApplication';
import { Res } from '../../Lib/DataTypes/Common';
import { JobSeekerModelType } from '../../Lib/DataTypes/Models/JobSeeker';
import { dbError } from '../../Lib/Utils/ErrorHandler';
import mongoose from 'mongoose';
import passwordHash from 'password-hash';
import { ResponseCode } from '../../Lib/Utils/ResponseCode';
import DropdownModel from '../../Model/Dropdown';
import { EmailServiceError, sendEmail } from '../../Lib/Utils/EmailService';

const CreateJobSeekerProfile = async (
    req: Request,
    res: Response<Res<JobSeekerModelType>>
): Promise<void> => {
    try {
        const plainPassword =
            typeof req.body?.password === 'string' && req.body.password.trim().length > 0
                ? req.body.password
                : '123456';

        const jobSeekerData = {
            ...req.body
        };

        if (plainPassword) {
            jobSeekerData.password = passwordHash.generate(plainPassword, { saltLength: 10 });
        }

        if (req.User) {
            jobSeekerData.addedBy = req.User?._id;
        }

        jobSeekerData.status = 'active';
        const newJobSeeker = new JobSeekerModel(jobSeekerData);
        const savedProfile = await newJobSeeker.save();
        const savedProfileObject = savedProfile.toObject();
        delete (savedProfileObject as any).password;

        const createdByRole = (req.User as any)?.role;
        const jobSeekerEmail =
            typeof jobSeekerData.email === 'string' && jobSeekerData.email.trim().length > 0
                ? jobSeekerData.email.trim()
                : undefined;

        console.log("Before sending email");
        console.log(jobSeekerEmail);
        console.log(plainPassword);
        console.log(createdByRole);

        if (createdByRole === 'recruiter' && jobSeekerEmail && plainPassword) {
        // if (jobSeekerEmail && plainPassword) {
            const portalName = process.env.APP_NAME ?? 'Job Portal';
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
                await sendEmail({
                    to: jobSeekerEmail,
                    subject,
                    htmlBody,
                    textBody
                });
            } catch (error) {
                const message =
                    error instanceof EmailServiceError
                        ? error.message
                        : error instanceof Error
                          ? error.message
                          : 'Unknown error';
                console.error('Failed to send job seeker credentials email:', message);
            }
        }

        res.status(ResponseCode.SUCCESS).json({
            status: true,
            data: savedProfileObject as JobSeekerModelType,
            message: 'Successfully Created Job Seeker Profile'
        });
    } catch (error) {
        dbError(error, res);
    }
};

// JobSeeker List Request Interface
interface JobSeekerListRequest {
    page?: number;
    limit?: number;
    status?: 'active' | 'inactive' | 'blocked' | 'pending';
    search?: string;
    sortBy?: 'createdAt' | 'updatedAt' | 'name' | 'signupProgress' | 'totalExperience' | 'expectedSalary';
    sortOrder?: 'asc' | 'desc';
    signupStage?: number;
    isVerified?: boolean;
    gender?: 'male' | 'female' | 'other';
    currentWorkingStatus?: 'working' | 'not-working' | 'serving-notice-period';
    experienceRange?: string; // e.g., "0-1", "1-3", "3-5", "5+"
    salaryRange?: string; // e.g., "0-50000", "50000-100000", "100000+"
    location?: string;
    skills?: string; // comma-separated skills
}

// Recruiter JobSeeker List Request Interface (with application filter)
interface RecruiterJobSeekerListRequest {
    page?: number;
    limit?: number;
    status?: 'active' | 'inactive' | 'blocked' | 'pending';
    search?: string;
    sortBy?: 'createdAt' | 'updatedAt' | 'name' | 'signupProgress' | 'totalExperience' | 'expectedSalary';
    sortOrder?: 'asc' | 'desc';
    signupStage?: number;
    isVerified?: boolean;
    gender?: 'male' | 'female' | 'other';
    currentWorkingStatus?: 'working' | 'not-working' | 'serving-notice-period';
    experienceRange?: string; // e.g., "0-1", "1-3", "3-5", "5+"
    salaryRange?: string; // e.g., "0-50000", "50000-100000", "100000+"
    location?: string;
    skills?: string; // comma-separated skills
    excludeAppliedForJob?: string; // Job ID to exclude jobseekers who have already applied
    showOnlyApplied?: boolean; // Show only jobseekers who have applied for the specific job
}

// JobSeeker Response Interface
interface JobSeekerResponse {
    _id: string;
    name?: string;
    email: string;
    profilePicture?: string;
    phone?: {
        number: string;
        countryCode: string;
    };
    about?: string;
    skills?: any[];
    experienceDetails?: any[];
    education?: any[];
    certifications?: any[];
    signupProgress: number;
    completedStages: number[];
    currentStage: number;
    status: string;
    isVerified: boolean;
    totalExperience?: number;
    expectedSalary?: number;
    currentSalary?: number;
    gender?: string;
    currentWorkingStatus?: string;
    preferredLocation?: string;
    // Address information
    currentAddress?: {
        address?: string;
        city?: string;
        state?: string;
        pincode?: string;
    } | null;
    permanentAddress?: {
        address?: string;
        city?: string;
        state?: string;
        pincode?: string;
    } | null;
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
        limit: number;
    };
    filters: {
        status?: string;
        search?: string;
        sortBy?: string;
        sortOrder?: string;
        signupStage?: number;
        isVerified?: boolean;
        gender?: string;
        currentWorkingStatus?: string;
        experienceRange?: string;
        salaryRange?: string;
        location?: string;
        skills?: string;
    };
}

// Recruiter JobSeeker List Response Interface (with application filter)
interface RecruiterJobSeekerListResponse {
    jobSeekers: JobSeekerResponse[];
    pagination: {
        currentPage: number;
        totalPages: number;
        totalJobSeekers: number;
        hasNextPage: boolean;
        hasPrevPage: boolean;
        limit: number;
    };
    filters: {
        status?: string;
        search?: string;
        sortBy?: string;
        sortOrder?: string;
        signupStage?: number;
        isVerified?: boolean;
        gender?: string;
        currentWorkingStatus?: string;
        experienceRange?: string;
        salaryRange?: string;
        location?: string;
        skills?: string;
        excludeAppliedForJob?: string;
        showOnlyApplied?: boolean;
    };
}

const normalizeSkills = async (skills: any): Promise<string[]> => {
    if (!Array.isArray(skills)) {
        return [];
    }

    console.log(skills);

    const skillsDropdown = await DropdownModel.findOne({ dropdownId: 'skills', isActive: true }).lean();
    const dropdownSkillMap = skillsDropdown?.values?.reduce((acc: Map<string, any>, value: any) => {
        if (value && value._id) {
            acc.set(value._id.toString(), value);
        }
        return acc;
    }, new Map<string, any>()) ?? new Map<string, any>();

    console.log(dropdownSkillMap);

    return skills.map(skill => {
        const dropdownSkill = dropdownSkillMap.get(skill);
        console.log(dropdownSkill);
        return dropdownSkill;
    });
}

const getAllJobSeekers = async (
    req: Request<any, any, any, JobSeekerListRequest>,
    res: Response<Res<JobSeekerListResponse>>
): Promise<void> => {
    try {
        const page = parseInt((req.query.page as any) || '1');
        const limit = parseInt((req.query.limit as any) || '20');
        const skip = (page - 1) * limit;

        // Build filter
        const filter: any = {};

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
            } else {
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
            } else {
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
        const orConditions: any[] = [];

        // Location filter
        if (req.query.location) {
            orConditions.push(
                { 'currentAddress.city': { $regex: req.query.location, $options: 'i' } },
                { 'permanentAddress.city': { $regex: req.query.location, $options: 'i' } },
                { 'preferredLocation': { $regex: req.query.location, $options: 'i' } }
            );
        }

        // Search functionality
        if (req.query.search) {
            const searchRegex = { $regex: req.query.search, $options: 'i' };
            orConditions.push(
                { name: searchRegex },
                { email: searchRegex },
                { about: searchRegex },
                { skills: searchRegex },
                { roleLookingFor: searchRegex },
                { currentIndustry: searchRegex },
                { areaOfExpertise: searchRegex },
                { functionalArea: searchRegex }
            );
        }

        // Apply $or conditions if any exist
        if (orConditions.length > 0) {
            filter.$or = orConditions;
        }

        // Sort functionality
        let sort: any = { createdAt: -1 };
        if (req.query.sortBy && req.query.sortOrder) {
            const sortField = req.query.sortBy as string;
            const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;
            sort = { [sortField]: sortOrder };
        }

        // Execute query
        const jobSeekers = await JobSeekerModel.find(filter)
            .select('-password -__v')
            .sort(sort)
            .skip(skip)
            .limit(limit);

        // Get total count
        const total = await JobSeekerModel.countDocuments(filter);

        // Format response
        const formattedJobSeekers: any[] = jobSeekers.map(jobSeeker => ({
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
            createdAt: (jobSeeker as any).createdAt?.toISOString() || new Date().toISOString(),
            updatedAt: (jobSeeker as any).updatedAt?.toISOString() || new Date().toISOString()
        }));

        res.status(ResponseCode.SUCCESS).json({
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
    } catch (error) {
        dbError(error, res);
    }
};

const getJobSeekerProfile = (req: Request, res: Response<Res<any>>): void => {
    JobSeekerModel.aggregate([
        {
            $match: {
                _id:
                    new mongoose.Types.ObjectId(req.params.id) ??
                    new mongoose.Types.ObjectId(req.User?._id)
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
        .then(async (result: Array<any>) => {
            if (result.length === 0) {
                res.status(ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Job Seeker Profile Not Found'
                });
                return;
            }

            result[0].skills = await normalizeSkills(result[0].skills);

            res.status(ResponseCode.SUCCESS).json({
                status: true,
                data: result[0],
                message: 'Successfully Retrieved Job Seeker Profile'
            });
        })
        .catch((error) => {
            dbError(error, res);
        });
};

const updateJobSeekerProfile = async (
    req: Request,
    res: Response<Res<JobSeekerModelType>>
): Promise<void> => {
    try {
        const updatedProfile = await JobSeekerModel.findByIdAndUpdate(
            { _id: new mongoose.Types.ObjectId(req.params.id) },
            { $set: req.body },
            { new: true, runValidators: true }
        ).select('-password -__v -createdAt -updatedAt');

        if (!updatedProfile) {
            res.status(ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Job Seeker Profile Not Found'
            });
            return;
        }

        res.status(ResponseCode.SUCCESS).json({
            status: true,
            data: updatedProfile,
            message: 'Successfully Updated Job Seeker Profile'
        });
    } catch (error) {
        dbError(error, res);
    }
};

// Get jobseekers created by specific recruiter with application filtering
const getRecruiterJobSeekers = async (
    req: Request<any, any, any, RecruiterJobSeekerListRequest>,
    res: Response<Res<any>>
): Promise<void> => {
    try {
        const page = parseInt((req.query.page as any) || '1');
        const limit = parseInt((req.query.limit as any) || '20');
        const skip = (page - 1) * limit;

        // Get recruiter ID from middleware
        const recruiterId = req.User?._id;
        if (!recruiterId) {
            res.status(ResponseCode.AUTH_ERROR).json({
                status: false,
                message: 'Recruiter not authenticated'
            });
            return;
        }

        // Build filter - only jobseekers created by this recruiter
        const filter: any = {
            addedBy: new mongoose.Types.ObjectId(recruiterId)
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
            } else {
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
            } else {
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
        const orConditions: any[] = [];

        // Location filter
        if (req.query.location) {
            orConditions.push(
                { 'currentAddress.city': { $regex: req.query.location, $options: 'i' } },
                { 'permanentAddress.city': { $regex: req.query.location, $options: 'i' } },
                { 'preferredLocation': { $regex: req.query.location, $options: 'i' } }
            );
        }

        // Search functionality
        if (req.query.search) {
            const searchRegex = { $regex: req.query.search, $options: 'i' };
            orConditions.push(
                { name: searchRegex },
                { email: searchRegex },
                { about: searchRegex },
                { skills: searchRegex },
                { roleLookingFor: searchRegex },
                { currentIndustry: searchRegex },
                { areaOfExpertise: searchRegex },
                { functionalArea: searchRegex }
            );
        }

        // Apply $or conditions if any exist
        if (orConditions.length > 0) {
            filter.$or = orConditions;
        }

        // Application filtering logic
        let jobSeekerIds: mongoose.Types.ObjectId[] = [];
        
        if (req.query.excludeAppliedForJob) {
            // Get jobseekers who have NOT applied for the specific job
            const jobId = new mongoose.Types.ObjectId(req.query.excludeAppliedForJob);
            const appliedJobSeekers = await JobApplicationModel.find({
                jobId: jobId,
                isActive: true
            }).distinct('applicantId');
            
            // Convert to ObjectIds
            const appliedJobSeekerIds = appliedJobSeekers.map(id => new mongoose.Types.ObjectId(id));
            
            // Exclude these jobseekers from the main query
            filter._id = { $nin: appliedJobSeekerIds };
        } else if (req.query.showOnlyApplied && req.query.excludeAppliedForJob) {
            // Get jobseekers who HAVE applied for the specific job
            const jobId = new mongoose.Types.ObjectId(req.query.excludeAppliedForJob);
            const appliedJobSeekers = await JobApplicationModel.find({
                jobId: jobId,
                isActive: true
            }).distinct('applicantId');
            
            // Convert to ObjectIds
            const appliedJobSeekerIds = appliedJobSeekers.map(id => new mongoose.Types.ObjectId(id));
            
            // Only include these jobseekers in the main query
            filter._id = { $in: appliedJobSeekerIds };
        }

        // Sort functionality
        let sort: any = { createdAt: -1 };
        if (req.query.sortBy && req.query.sortOrder) {
            const sortField = req.query.sortBy as string;
            const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;
            sort = { [sortField]: sortOrder };
        }

        // Execute query
        const jobSeekers = await JobSeekerModel.find(filter)
            .select('-password -__v')
            .sort(sort)
            .skip(skip)
            .limit(limit);

        // Get total count
        const total = await JobSeekerModel.countDocuments(filter);

        // Format response
        const formattedJobSeekers: any[] = await Promise.all(jobSeekers.map(async jobSeeker => ({
            _id: jobSeeker._id.toString(),
            name: jobSeeker.name,
            email: jobSeeker.email,
            profilePicture: jobSeeker.profilePicture,
            phone: jobSeeker.phone,
            about: jobSeeker.about,
            skills: await normalizeSkills(jobSeeker.skills),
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
            createdAt: (jobSeeker as any).createdAt?.toISOString() || new Date().toISOString(),
            updatedAt: (jobSeeker as any).updatedAt?.toISOString() || new Date().toISOString()
        })))    ;

        res.status(ResponseCode.SUCCESS).json({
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
                } as any
            },
            message: 'Recruiter job seekers retrieved successfully'
        });
    } catch (error) {
        console.error('Error in getRecruiterJobSeekers:', error);
        dbError(error, res);
    }
};

const JobSeekerController = {
    getJobSeekerProfile,
    updateJobSeekerProfile,
    CreateJobSeekerProfile,
    getAllJobSeekers,
    getRecruiterJobSeekers
};

export default JobSeekerController;

import { Request, Response } from 'express';
import { Res } from '../../Lib/DataTypes/Common';
import { ResponseCode } from '../../Lib/Utils/ResponseCode';
import JobModel from '../../Model/Job';
import JobApplicationModel from '../../Model/JobApplication';
import { dbError } from '../../Lib/Utils/ErrorHandler';
import { InputValidator } from '../../Lib/Utils/ErrorHandler';
import { JobPostRequest } from '../../Lib/DataTypes/Requests/Corporate/Job';
import { JobModelType } from '../../Lib/DataTypes/Models/Job';
import mongoose from 'mongoose';
import DropdownModel from '../../Model/Dropdown';

interface PaginationQuery {
    page?: string;
    limit?: string;
    search?: string;
    location?: string;
    experienceLevel?: string;
    jobType?: string;
    sortBy?: string;
    sortOrder?: string;
    status?: 'active' | 'inactive' | 'closed';
}

export const CreateJob = async (
    req: Request<any, any, JobPostRequest>,
    res: Response<Res<JobModelType>>
): Promise<void> => {
    try {
        await InputValidator(req.body, {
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
            if (!req.body.walkInDate) missingFields.push('walkInDate');
            if (!req.body.walkInTime) missingFields.push('walkInTime');
            if (!req.body.walkInAddress) missingFields.push('walkInAddress');
            if (!req.body.spocName) missingFields.push('spocName');
            if (!req.body.spocNumber) missingFields.push('spocNumber');

            if (missingFields.length > 0) {
                res.status(ResponseCode.VALIDATION_ERROR || 400).json({
                    status: false,
                    message: `Walk-in interview fields are required: ${missingFields.join(', ')}`
                });
                return;
            }
        }

        // Create new job posting
        const job = new JobModel({
            ...req.body,
            postedBy: req.User?._id,
            status: 'pending' // Pending approval by admin
        });

        await job.save();

        res.status(ResponseCode.SUCCESS).json({
            status: true,
            message: 'Job posted successfully',
            data: job
        });
    } catch (error) {
        dbError(error, res);
    }
};

export const GetJobsByCompany = async (
    req: Request<any, any, any, PaginationQuery>,
    res: Response<Res<any>>
): Promise<void> => {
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
        const matchStage: any = {
            postedBy: new mongoose.Types.ObjectId(req.User?._id)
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
        const sortStage: any = {};
        sortStage[sortBy] = sortOrder;

        const [jobs, jobCount] = await Promise.all([
            JobModel.aggregate([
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
            JobModel.countDocuments(matchStage)
        ]);

        // Get additional data for each job
        const enhancedJobs = await Promise.all(jobs.map(async (job) => {
            // Get corporate details
            const corporate = (await mongoose
                .model('Corporate')
                .findById(job.postedBy)
                .select('basicInformation spocInformation')
                .lean()) as any;
            
            // Get application statistics
            const applicationStats = await JobApplicationModel.aggregate([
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

            return {
                ...job,
                // Posted by details
                postedBy: corporate ? {
                    _id: corporate._id,
                    companyName: corporate.basicInformation?.companyName || 'N/A',
                    companyLogo: corporate.basicInformation?.companyLogo || '',
                    companyEmail: corporate.basicInformation?.companyEmail || '',
                    companyType: corporate.basicInformation?.companyType || '',
                    websiteURL: corporate.basicInformation?.websiteURL || '',
                    companyContactNumber: corporate.basicInformation?.companyContactNumber || null,
                    spocName: corporate.spocInformation?.fullName || 'N/A'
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
                applicationStats: stats
            };
        }));

        res.status(ResponseCode.SUCCESS).json({
            status: true,
            message: 'Jobs retrieved successfully',
            data: enhancedJobs,
            pagination: {
                total: jobCount,
                currentPage: page,
                totalPages: Math.ceil(jobCount / limit)
            }
        });
    } catch (error) {
        dbError(error, res);
    }
};

export const GetJob = async (
    req: Request<{ id: string }>,
    res: Response<Res<any>>
): Promise<void> => {
    try {
        const { id } = req.params;
        const corporateId = req.User?._id;

        if (!corporateId) {
            res.status(ResponseCode.AUTH_ERROR).json({
                status: false,
                message: 'Authentication required'
            });
            return;
        }

        const job = await JobModel.findOne({
            _id: new mongoose.Types.ObjectId(id),
            postedBy: new mongoose.Types.ObjectId(corporateId)
        })
            .populate({
                path: 'postedBy',
                select: 'basicInformation spocInformation'
            })
            .lean();

        if (!job) {
            res.status(ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Job not found or you do not have permission to view it'
            });
            return;
        }

        // Get corporate details
        const corporate =
            job.postedBy && typeof job.postedBy === 'object' && !Array.isArray(job.postedBy)
                ? (job.postedBy as any)
                : null;
        
        // Get application statistics
        const applicationStats = await JobApplicationModel.aggregate([
            { $match: { jobId: new mongoose.Types.ObjectId(id) } },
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

        const skillsDropdown = await DropdownModel.findOne({ dropdownId: 'skills', isActive: true }).lean();

        const dropdownSkillMap = skillsDropdown?.values?.reduce((acc: Map<string, any>, value: any) => {
            if (value && value._id) {
                acc.set(value._id.toString(), value);
            }
            return acc;
        }, new Map<string, any>()) ?? new Map<string, any>();

        const formattedSkills = Array.isArray(job.requiredSkills)
            ? (job.requiredSkills as any[])
                  .map((skill) => {
                      if (!skill) {
                          return null;
                      }

                      const skillId =
                          typeof skill === 'string'
                              ? skill
                              : skill instanceof mongoose.Types.ObjectId
                              ? skill.toString()
                              : skill._id
                              ? skill._id.toString()
                              : skill.id
                              ? skill.id.toString()
                              : typeof skill === 'object' && 'toString' in skill
                              ? (skill as any).toString()
                              : null;

                      if (!skillId) {
                          return null;
                      }

                      const dropdownSkill = dropdownSkillMap.get(skillId);

                      if (dropdownSkill) {
                          return {
                              _id: dropdownSkill._id,
                              value: dropdownSkill.value ?? dropdownSkill.skillName ?? '',
                              label: dropdownSkill.label ?? dropdownSkill.value ?? '',
                              isActive: dropdownSkill.isActive ?? true,
                              metadata: dropdownSkill.metadata ?? {}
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
        const enhancedJob = {
            ...job,
            // Posted by details (populated)
            postedBy: corporate ? {
                _id: corporate._id,
                companyName: corporate.basicInformation?.companyName || 'N/A',
                companyLogo: corporate.basicInformation?.companyLogo || '',
                companyEmail: corporate.basicInformation?.companyEmail || '',
                companyType: corporate.basicInformation?.companyType || '',
                websiteURL: corporate.basicInformation?.websiteURL || '',
                companyContactNumber: corporate.basicInformation?.companyContactNumber || null,
                spocName: corporate.spocInformation?.fullName || 'N/A',
                spocEmail: corporate.spocInformation?.email || '',
                spocPhone: corporate.spocInformation?.phoneNumber || ''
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
            totalAppliedCandidates: stats.totalApplications
        };

        res.status(ResponseCode.SUCCESS).json({
            status: true,
            message: 'Job retrieved successfully',
            data: enhancedJob
        });
    } catch (error) {
        dbError(error, res);
    }
};

export const UpdateJob = async (
    req: Request<{ id: string }, any, JobPostRequest>,
    res: Response<Res<JobModelType>>
): Promise<void> => {
    try {
        const { id } = req.params;

        // Validate input for update (make fields optional)
        const validationRules: any = {};

        // Only validate fields that are present in the request
        if (req.body.jobTitle) validationRules.jobTitle = 'string';
        if (req.body.jobType) validationRules.jobType = 'string';
        if (req.body.workingHours) validationRules.workingHours = 'string';
        if (req.body.workingDays) validationRules.workingDays = 'string';
        if (req.body.isSundayWorking) validationRules.isSundayWorking = 'boolean';
        if (req.body.officeLocation) validationRules.officeLocation = 'string';
        if (req.body.city) validationRules.city = 'string';
        if (req.body.state) validationRules.state = 'string';
        if (req.body.pincode) validationRules.pincode = 'string';
        if (req.body.modeOfWork) validationRules.modeOfWork = 'string';
        if (req.body.experienceLevel) validationRules.experienceLevel = 'string';
        if (req.body.genderPreference) validationRules.genderPreference = 'string';
        if (req.body.minimumEducation) validationRules.minimumEducation = 'string';
        if (req.body.englishLevel) validationRules.englishLevel = 'string';
        if (req.body.regionalLanguageRequired !== undefined)
            validationRules.regionalLanguageRequired = 'boolean';
        if (req.body.preferredAgeRange) validationRules.preferredAgeRange = 'string';
        if (req.body.requiredSkills) validationRules.requiredSkills = 'array';
        if (req.body.twoWheelerMandatory) validationRules.twoWheelerMandatory = 'boolean';
        if (req.body.jobDescription) validationRules.jobDescription = 'string';
        if (req.body.isWalkInInterview !== undefined) validationRules.isWalkInInterview = 'boolean';

        // Walk-in Interview Fields (validate if present)
        if (req.body.walkInDate) validationRules.walkInDate = 'string';
        if (req.body.walkInTime) validationRules.walkInTime = 'string';
        if (req.body.walkInAddress) validationRules.walkInAddress = 'string';
        if (req.body.spocName) validationRules.spocName = 'string';
        if (req.body.spocNumber) validationRules.spocNumber = 'string';

        if (Object.keys(validationRules).length > 0) {
            await InputValidator(req.body, validationRules);
        }

        const existingJob = await JobModel.findOne({
            _id: new mongoose.Types.ObjectId(id),
            postedBy: new mongoose.Types.ObjectId(req.User?._id)
        });

        if (!existingJob) {
            res.status(ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Job not found or you do not have permission to update it'
            });
            return;
        }

        // Update job with new data
        const updatedJob = await JobModel.findByIdAndUpdate(
            id,
            { $set: req.body },
            { new: true, runValidators: true }
        ).populate('requiredSkills', 'skillName isActive');

        if (!updatedJob) {
            res.status(ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Failed to update job'
            });
            return;
        }

        res.status(ResponseCode.SUCCESS).json({
            status: true,
            message: 'Job updated successfully',
            data: updatedJob as JobModelType
        });
    } catch (error) {
        dbError(error, res);
    }
};

// Don't forget to add UpdateJob to the JobController object
const JobController = {
    CreateJob,
    GetJobsByCompany,
    GetJob,
    UpdateJob
};

export default JobController;

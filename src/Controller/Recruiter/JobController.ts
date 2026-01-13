import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { Res } from '../../Lib/DataTypes/Common';
import { ResponseCode } from '../../Lib/Utils/ResponseCode';
import JobModel from '../../Model/Job';
import { dbError } from '../../Lib/Utils/ErrorHandler';
import { JobModelType } from '../../Lib/DataTypes/Models/Job';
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
    console.log("---------------------------")

    return skills.map(skill => {
        const dropdownSkill = dropdownSkillMap.get(skill._id.toString());
        console.log(dropdownSkill);
        return dropdownSkill;
    });
}

/**
 * Get jobs with pagination, filtering and sorting
 */
export const GetJobs = async (
    req: Request<any, any, any, PaginationQuery>,
    res: Response<Res<JobModelType[]>>
): Promise<void> => {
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
        const matchStage: any = {};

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
        const sortStage: any = {};
        sortStage[sortBy] = sortOrder;

        const [jobs, jobCount] = await Promise.all([
            JobModel.aggregate([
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
            JobModel.countDocuments(matchStage)
        ]);

        res.status(ResponseCode.SUCCESS).json({
            status: true,
            message: 'Jobs retrieved successfully',
            data: jobs,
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

/**
 * Get a specific job by ID with company details
 */
export const GetJob = async (
    req: Request<{ id: string }>,
    res: Response<Res<any>>
): Promise<void> => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            res.status(ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: 'Invalid job ID format'
            });
            return;
        }

        const job = await JobModel.findById(new mongoose.Types.ObjectId(id))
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

        const corporate =
            job.postedBy && typeof job.postedBy === 'object' && !Array.isArray(job.postedBy)
                ? (job.postedBy as any)
                : null;

        const formattedJob = {
            ...job,
            postedBy: corporate
                ? {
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
                  }
                : null,
            requiredSkills: await normalizeSkills(job.requiredSkills)
        };

        res.status(ResponseCode.SUCCESS).json({
            status: true,
            message: 'Job details retrieved successfully',
            data: formattedJob
        });
    } catch (error) {
        dbError(error, res);
    }
};

export default {
    GetJobs,
    GetJob
};

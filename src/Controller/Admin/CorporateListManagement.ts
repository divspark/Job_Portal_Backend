import { Request, Response } from 'express';
import mongoose from 'mongoose';
import CorporateModel from '../../Model/Corporate';
import JobModel from '../../Model/Job';
import TrainingModel from '../../Model/Training';
import RecruiterModel from '../../Model/Recruiter';
import JobApplicationModel from '../../Model/JobApplication';
import TrainingApplicationModel from '../../Model/TrainingApplication';
import { Res } from '../../Lib/DataTypes/Common';
import { ResponseCode } from '../../Lib/Utils/ResponseCode';
import { dbError } from '../../Lib/Utils/ErrorHandler';

// Get all corporates/companies with filters and pagination
const getAllCorporates = (
    req: Request,
    res: Response<Res<any>>
): void => {
    try {
        const {
            page = 1,
            limit = 20,
            status,
            verification,
            isVerified,
            industry,
            companySize,
            location,
            search,
            sortBy = 'createdAt',
            sortOrder = 'desc'
        } = req.query;

        // Build filter object
        const filter: any = {};

        if (status) {
            filter.status = status; // 'active', 'inactive', 'blocked', 'pending'
        }

        // Support both 'verification' and 'isVerified' parameters
        if (verification) {
            if (verification === 'verified') filter.isVerified = true;
            else if (verification === 'unverified') filter.isVerified = false;
        } else if (isVerified !== undefined) {
            // Handle isVerified as boolean string
            filter.isVerified = String(isVerified) === 'true';
        }

        if (industry) filter.industryType = new RegExp(industry as string, 'i');
        // companySize is not in the model, skip this filter
        if (location && !search) {
            const locationRegex = new RegExp(location as string, 'i');
            filter.$or = [
                { city: locationRegex },
                { state: locationRegex },
                { currentAddress: locationRegex }
            ];
        }

        // Search filter (takes precedence over location filter)
        if (search) {
            const searchRegex = new RegExp(search as string, 'i');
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
                const locationRegex = new RegExp(location as string, 'i');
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
            } else {
                filter.$or = searchConditions;
            }
        }

        // Build sort object
        const sort: any = {};
        sort[sortBy as string] = sortOrder === 'asc' ? 1 : -1;

        const pageNum = parseInt(String(page));
        const limitNum = parseInt(String(limit));
        const skip = (pageNum - 1) * limitNum;

        // Execute query with pagination
        Promise.all([
            CorporateModel.find(filter)
                .select('-password')
                .sort(sort)
                .skip(skip)
                .limit(limitNum),
            CorporateModel.countDocuments(filter)
        ])
            .then(async ([corporates, totalCorporates]) => {
                const totalPages = Math.ceil(totalCorporates / limitNum);

                // Get job and training counts for all corporates
                const corporateIds = corporates.map((c: any) => c._id);
                const [jobCounts, trainingCounts] = await Promise.all([
                    JobModel.aggregate([
                        { $match: { postedBy: { $in: corporateIds } } },
                        { $group: { _id: '$postedBy', count: { $sum: 1 } } }
                    ]),
                    TrainingModel.aggregate([
                        { $match: { postedBy: { $in: corporateIds } } },
                        { $group: { _id: '$postedBy', count: { $sum: 1 } } }
                    ])
                ]);

                // Create maps for quick lookup
                const jobCountMap = new Map(jobCounts.map((jc: any) => [jc._id.toString(), jc.count]));
                const trainingCountMap = new Map(trainingCounts.map((tc: any) => [tc._id.toString(), tc.count]));

                // Format corporates data
                const formattedCorporates = corporates.map((corporate: any) => {
                    const corporateId = corporate._id.toString();
                    return {
                        _id: corporateId,
                        companyName: corporate.basicInformation?.companyName || 'N/A',
                        companyLogo: corporate.basicInformation?.companyLogo || '',
                        companyDescription: corporate.basicInformation?.companyDescription || '',
                        email: corporate.basicInformation?.companyEmail || 'N/A',
                        contactNumber: corporate.basicInformation?.companyContactNumber || null,
                        website: corporate.basicInformation?.websiteURL || '',
                        companyType: corporate.basicInformation?.companyType || '',
                        spocName: corporate.spocInformation?.fullName || 'N/A',
                        spocEmail: corporate.spocInformation?.email || '',
                        spocContact: corporate.spocInformation?.contactNumber || null,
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

                res.status(ResponseCode.SUCCESS).json({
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
            })
            .catch((error: any) => dbError(error, res));
    } catch (error: any) {
        res.status(ResponseCode.SERVER_ERROR).json({
            status: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Get corporate details by ID
const getCorporateDetails = (
    req: Request,
    res: Response<Res<any>>
): void => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            res.status(ResponseCode.BAD_REQUEST).json({
                status: false,
                message: 'Invalid corporate ID'
            });
            return;
        }

        CorporateModel.findById(id)
            .select('-password')
            .then(async (corporate: any) => {
                if (!corporate) {
                    res.status(ResponseCode.NOT_FOUND_ERROR).json({
                        status: false,
                        message: 'Corporate not found'
                    });
                    return;
                }

                // Get jobs count and statistics for this corporate
                const [
                    totalJobs,
                    activeJobs,
                    inactiveJobs,
                    closedJobs,
                    totalTrainings,
                    activeTrainings,
                    inactiveTrainings,
                    closedTrainings,
                    totalRecruiters,
                    activeRecruiters
                ] = await Promise.all([
                    JobModel.countDocuments({ postedBy: id }),
                    JobModel.countDocuments({ postedBy: id, status: 'active' }),
                    JobModel.countDocuments({ postedBy: id, status: 'inactive' }),
                    JobModel.countDocuments({ postedBy: id, status: 'closed' }),
                    TrainingModel.countDocuments({ postedBy: id }),
                    TrainingModel.countDocuments({ postedBy: id, status: 'active' }),
                    TrainingModel.countDocuments({ postedBy: id, status: 'inactive' }),
                    TrainingModel.countDocuments({ postedBy: id, status: 'closed' }),
                    RecruiterModel.countDocuments({ corporateId: id }),
                    RecruiterModel.countDocuments({ corporateId: id, isActive: true })
                ]);

                // Get job application statistics
                const jobIds = await JobModel.find({ postedBy: id }).distinct('_id');
                const jobApplicationStats = await JobApplicationModel.aggregate([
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
                const trainingIds = await TrainingModel.find({ postedBy: id }).distinct('_id');
                const trainingApplicationStats = await TrainingApplicationModel.aggregate([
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
                        companyName: corporate.basicInformation?.companyName || 'N/A',
                        companyLogo: corporate.basicInformation?.companyLogo || '',
                        companyEmail: corporate.basicInformation?.companyEmail || 'N/A',
                        companyContactNumber: corporate.basicInformation?.companyContactNumber || null,
                        websiteURL: corporate.basicInformation?.websiteURL || '',
                        companyType: corporate.basicInformation?.companyType || '',
                        companyDescription: corporate.basicInformation?.companyDescription || ''
                    },
                    spocInformation: {
                        fullName: corporate.spocInformation?.fullName || 'N/A',
                        email: corporate.spocInformation?.email || '',
                        contactNumber: corporate.spocInformation?.contactNumber || null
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

                res.status(ResponseCode.SUCCESS).json({
                    status: true,
                    message: 'Corporate details retrieved successfully',
                    data: {
                        corporate: formattedCorporate
                    }
                });
            })
            .catch((error: any) => dbError(error, res));
    } catch (error: any) {
        res.status(ResponseCode.SERVER_ERROR).json({
            status: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Get corporate statistics
const getCorporateStats = (
    req: Request,
    res: Response<Res<any>>
): void => {
    try {
        Promise.all([
            CorporateModel.countDocuments(),
            CorporateModel.countDocuments({ status: 'active' }),
            CorporateModel.countDocuments({ isVerified: true }),
            CorporateModel.countDocuments({ status: 'pending' }),
            CorporateModel.countDocuments({ status: 'blocked' }),
            CorporateModel.aggregate([
                {
                    $group: {
                        _id: '$industryType',
                        count: { $sum: 1 }
                    }
                },
                { $sort: { count: -1 } },
                { $limit: 10 }
            ]),
            CorporateModel.aggregate([
                {
                    $group: {
                        _id: '$basicInformation.companyType',
                        count: { $sum: 1 }
                    }
                },
                { $sort: { count: -1 } },
                { $limit: 10 }
            ]),
            CorporateModel.aggregate([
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
                res.status(ResponseCode.SUCCESS).json({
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
                            byIndustry: industries.map((item: any) => ({
                                industry: item._id || 'Not specified',
                                count: item.count
                            })),
                            byCompanyType: companyTypes.map((item: any) => ({
                                companyType: item._id || 'Not specified',
                                count: item.count
                            })),
                            byLocation: locations.map((item: any) => ({
                                location: item._id.city && item._id.state 
                                    ? `${item._id.city}, ${item._id.state}` 
                                    : (item._id.city || item._id.state || 'Not specified'),
                                count: item.count
                            }))
                        }
                    }
                });
            })
            .catch((error: any) => dbError(error, res));
    } catch (error: any) {
        res.status(ResponseCode.SERVER_ERROR).json({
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

export default CorporateListManagementController;

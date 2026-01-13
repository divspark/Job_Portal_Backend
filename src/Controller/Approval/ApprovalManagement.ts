import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { InputValidator, dbError } from '../../Lib/Utils/ErrorHandler';
import { ResponseCode } from '../../Lib/Utils/ResponseCode';
import { Res } from '../../Lib/DataTypes/Common';
import ApprovalModel, { ApprovalStatus, ApprovalType } from '../../Model/Approval';
import {
    CreateApprovalRequest,
    UpdateApprovalRequest,
    ReviewApprovalRequest,
    ApprovalListRequest,
    BulkApprovalRequest,
    ApprovalStatsRequest
} from '../../Lib/DataTypes/Requests/Approval/ApprovalManagement';
import {
    CreateApprovalResponse,
    UpdateApprovalResponse,
    ReviewApprovalResponse,
    ApprovalListResponse,
    ApprovalStatsResponse,
    BulkApprovalResponse,
    ApprovalDetailsResponse,
    ApprovalDashboardResponse
} from '../../Lib/DataTypes/Responses/Approval/ApprovalManagement';
import { ApprovalModelType } from '../../Lib/DataTypes/Models/Approval';

// Import models for fetching applicant data
import CorporateModel from '../../Model/Corporate';
import RecruiterModel from '../../Model/Recruiter';
import TrainerModel from '../../Model/Trainer';
import JobSeekerModel from '../../Model/JobSeeker';
import JobModel from '../../Model/Job';
import TrainingModel from '../../Model/Training';
import SkillModel from '../../Model/Skill';
import SectorSpecializationModel from '../../Model/SectorSpecialization';
import DropdownModel from '../../Model/Dropdown';

// Helper function to fetch applicant data from appropriate model
const fetchApplicantData = async (applicantId: string, applicantType: string): Promise<any> => {
    const objectId = new mongoose.Types.ObjectId(applicantId);
    const normalizedType = (applicantType || '').toLowerCase();

    switch (normalizedType) {
        case 'corporate':
            return await CorporateModel.findById(objectId).lean();
        case 'recruiter':
            return await RecruiterModel.findById(objectId)
                .populate('user', 'firstName lastName email profileImage')
                .lean();
        case 'trainer':
            return await TrainerModel.findById(objectId).lean();
        case 'jobseeker':
            return await JobSeekerModel.findById(objectId).lean();
        case 'job':
            return await JobModel.findById(objectId)
            .populate('postedBy', 'basicInformation spocInformation')
            .lean();
        case 'training': {
            const training = await TrainingModel.findById(objectId)
                .populate('postedBy', 'basicInformation spocInformation');
            return training ? training.toObject() : null;
        }
        default:
            throw new Error(`Unknown applicant type: ${applicantType}`);
    }
};

const buildApplicantDetails = (latestData: any, applicantType: string): any => {
    if (!latestData) {
        return null;
    }

    const normalizedType = (applicantType || '').toLowerCase();

    switch (normalizedType) {
        case 'recruiter': {
            const user = latestData.user;
            const firstName = user?.firstName || latestData.firstName || '';
            const lastName = user?.lastName || latestData.lastName || '';
            const fullName = `${firstName} ${lastName}`.trim() || latestData.name || 'N/A';

            return {
                name: fullName,
                firstName: firstName || fullName,
                lastName: lastName || '',
                email: user?.email || latestData.email || 'N/A',
                profileImage: user?.profileImage || latestData.profileImage || 'N/A',
                company: latestData.lastOrganization?.name || 'N/A'
            };
        }
        case 'trainer':
            return {
                name: latestData.name || 'N/A',
                firstName: latestData.name || 'N/A',
                lastName: '',
                email: latestData.email || 'N/A',
                profileImage: latestData.profileImage || 'N/A',
                company: latestData.WorkingDetails?.companyName || 'N/A',
                expertiseAreas: latestData.expertiseAreas || []
            };
        case 'corporate': {
            const basicInfo = latestData.basicInformation || {};
            const spocInfo = latestData.spocInformation || {};
            return {
                name: basicInfo.companyName || 'N/A',
                firstName: basicInfo.companyName || 'N/A',
                lastName: '',
                email: basicInfo.companyEmail || 'N/A',
                profileImage: basicInfo.companyLogo || 'N/A',
                companyName: basicInfo.companyName || 'N/A',
                companyType: basicInfo.companyType || 'N/A',
                spocName: spocInfo.fullName || 'N/A',
                spocEmail: spocInfo.email || 'N/A'
            };
        }
        case 'jobseeker':
            return {
                name: latestData.name || 'N/A',
                firstName: latestData.name || 'N/A',
                lastName: '',
                email: latestData.email || 'N/A',
                profileImage: latestData.profilePicture || 'N/A'
            };
        case 'job':
            return {
                name: latestData.jobTitle || 'N/A',
                firstName: latestData.jobTitle || 'N/A',
                lastName: '',
                email: 'N/A',
                profileImage: latestData.companyLogo || 'N/A',
                company: latestData.companyName || 'N/A'
            };
        case 'training':
            return {
                name: latestData.title || 'N/A',
                firstName: latestData.title || 'N/A',
                lastName: '',
                email: latestData.contactEmail || 'N/A',
                profileImage: latestData.bannerImage || 'N/A',
                provider: latestData.trainingProvider || 'N/A'
            };
        default:
            return null;
    }
};

// Helper function to format approval response
const formatApprovalResponse = (approval: any): any => {
    const baseResponse: any = {
        _id: approval._id.toString(),
        type: approval.type,
        status: approval.status,
        applicantId: approval.applicantId.toString(),
        applicantType: approval.applicantType,
        data: approval.data,
        originalData: approval.originalData,
        submittedAt: approval.submittedAt.toISOString(),
        reviewedAt: approval.reviewedAt?.toISOString(),
        reviewedBy: approval.reviewedBy?.toString(),
        reviewerNotes: approval.reviewerNotes,
        rejectionReason: approval.rejectionReason,
        version: approval.version,
        isActive: approval.isActive,
        createdAt: approval.createdAt.toISOString(),
        updatedAt: approval.updatedAt.toISOString()
    };

    // Add specific details based on applicant type
    if ((approval.applicantType === 'recruiter' || approval.type === 'recruiter') && approval.applicantDetails) {
        // Check if sectorSpecialization contains only IDs (strings) and populate them
        if (approval.applicantDetails.sectorSpecialization && approval.applicantDetails.sectorSpecialization.length > 0) {
            const firstArea = approval.applicantDetails.sectorSpecialization[0];
            // If it's a string (ID), we need to populate it
            if (typeof firstArea === 'string') {
                // This will be handled in the main function with Promise.all
                baseResponse.applicantDetails = approval.applicantDetails;
                baseResponse._needsSectorPopulation = true;
            } else {
                baseResponse.applicantDetails = approval.applicantDetails;
            }
        } else {
            baseResponse.applicantDetails = approval.applicantDetails;
        }
    } else if ((approval.applicantType === 'trainer' || approval.type === 'trainer') && approval.applicantDetails) {
        // Check if expertiseAreas contains only IDs (strings) and populate them
        if (approval.applicantDetails.expertiseAreas && approval.applicantDetails.expertiseAreas.length > 0) {
            const firstArea = approval.applicantDetails.expertiseAreas[0];
            // If it's a string (ID), we need to populate it
            if (typeof firstArea === 'string') {
                // This will be handled in the main function with Promise.all
                baseResponse.applicantDetails = approval.applicantDetails;
                baseResponse._needsSkillPopulation = true;
            } else {
                baseResponse.applicantDetails = approval.applicantDetails;
            }
        } else {
            baseResponse.applicantDetails = approval.applicantDetails;
        }
    } else if ((approval.applicantType === 'recruiter' || approval.type === 'recruiter') && approval.applicantId) {
        // Fallback for non-aggregation results
        const applicant = approval.applicantId;
        baseResponse.applicantDetails = {
            name: applicant.firstName && applicant.lastName 
                ? `${applicant.firstName} ${applicant.lastName}` 
                : 'N/A',
            firstName: applicant.firstName || 'N/A',
            lastName: applicant.lastName || 'N/A',
            email: applicant.email || 'N/A',
            profileImage: applicant.profileImage || 'N/A',
            company: applicant.lastOrganization?.name || 'N/A'
        };
    } else if ((approval.applicantType === 'trainer' || approval.type === 'trainer') && approval.applicantId) {
        // Fallback for trainer non-aggregation results
        const applicant = approval.applicantId;
        baseResponse.applicantDetails = {
            name: applicant.name || 'N/A',
            firstName: applicant.name || 'N/A',
            lastName: '',
            email: applicant.email || 'N/A',
            profileImage: applicant.profileImage || 'N/A',
            company: applicant.WorkingDetails?.companyName || 'N/A',
            expertiseAreas: applicant.expertiseAreas || []
        };
    } else if ((approval.applicantType === 'corporate' || approval.type === 'corporate') && approval.data) {
        // Handle corporate approvals
        const corporateData = approval.data;
        baseResponse.applicantDetails = {
            name: corporateData.basicInformation?.companyName || 'N/A',
            firstName: corporateData.basicInformation?.companyName || 'N/A',
            lastName: '',
            email: corporateData.basicInformation?.companyEmail || 'N/A',
            profileImage: corporateData.basicInformation?.companyLogo || 'N/A',
            companyName: corporateData.basicInformation?.companyName || 'N/A',
            companyType: corporateData.basicInformation?.companyType || 'N/A',
            spocName: corporateData.spocInformation?.fullName || 'N/A',
            spocEmail: corporateData.spocInformation?.email || 'N/A'
        };
    }

    return baseResponse;
};

// Create new approval (when someone submits for approval)
const createApproval = (
    req: Request<any, any, CreateApprovalRequest>,
    res: Response<Res<CreateApprovalResponse>>
): void => {
    InputValidator(req.body, {
        type: 'required|string|in:corporate,recruiter,trainer,jobseeker,job,training',
        applicantId: 'required|string',
        applicantType: 'required|string'
    })
        .then(() => {
            // Check if approval already exists for this applicant
            ApprovalModel.findOne({
                applicantId: new mongoose.Types.ObjectId(req.body.applicantId),
                applicantType: req.body.applicantType,
                type: req.body.type,
                status: ApprovalStatus.PENDING,
                isActive: true
            })
                .then((existingApproval) => {
                    if (existingApproval) {
                        res.status(ResponseCode.DUPLICATE_KEY_ERROR).json({
                            status: false,
                            message: 'Approval request already exists for this applicant'
                        });
                        return;
                    }

                    // Fetch applicant data from the appropriate model based on applicantType
                    fetchApplicantData(req.body.applicantId.toString(), req.body.applicantType)
                        .then((applicantData) => {
                            if (!applicantData) {
                                res.status(ResponseCode.NOT_FOUND_ERROR).json({
                                    status: false,
                                    message: `${req.body.applicantType} not found`
                                });
                                return;
                            }

                            // Create new approval with fetched data
                            const approvalData = {
                                type: req.body.type,
                                applicantId: new mongoose.Types.ObjectId(req.body.applicantId),
                                applicantType: req.body.applicantType,
                                data: applicantData,
                                status: ApprovalStatus.PENDING,
                                version: 1
                            };

                            const approval = new ApprovalModel(approvalData);

                            approval.save()
                                .then((savedApproval) => {
                                    const response: Res<CreateApprovalResponse> = {
                                        status: true,
                                        message: 'Approval request submitted successfully',
                                        data: {
                                            approval: formatApprovalResponse(savedApproval),
                                            message: `Approval request for ${req.body.applicantType} has been submitted and is pending review`
                                        }
                                    };
                                    res.status(ResponseCode.SUCCESS).json(response);
                                })
                                .catch((error) => dbError(error, res));
                        })
                        .catch((error) => {
                            res.status(ResponseCode.NOT_FOUND_ERROR).json({
                                status: false,
                                message: `Error fetching ${req.body.applicantType} data: ${error.message}`
                            });
                        });
                })
                .catch((error) => dbError(error, res));
        })
        .catch((error) => {
            res.status(ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: error
            });
        });
};

// Get all approvals with filtering and pagination
const getAllApprovals = (
    req: Request<any, any, any, ApprovalListRequest>,
    res: Response<Res<ApprovalListResponse>>
): void => {
    const page = parseInt(String(req.query.page || '1')) || 1;
    const limit = parseInt(String(req.query.limit || '10')) || 10;
    const skip = (page - 1) * limit;

    // Build filter query
    const filter: any = { isActive: true };
    if (req.query.type) filter.type = req.query.type;
    if (req.query.status) filter.status = req.query.status;
    if (req.query.applicantType) filter.applicantType = req.query.applicantType;
    if (req.query.search) {
        filter.$or = [
            { applicantType: { $regex: req.query.search, $options: 'i' } },
            { 'data.companyName': { $regex: req.query.search, $options: 'i' } },
            { 'data.firstName': { $regex: req.query.search, $options: 'i' } },
            { 'data.lastName': { $regex: req.query.search, $options: 'i' } },
            { 'data.title': { $regex: req.query.search, $options: 'i' } },
            { 'data.email': { $regex: req.query.search, $options: 'i' } },
            { 'data.name': { $regex: req.query.search, $options: 'i' } } // For JobSeeker name field
        ];
    }

    // Date range filter
    if (req.query.dateFrom || req.query.dateTo) {
        filter.submittedAt = {};
        if (req.query.dateFrom) {
            filter.submittedAt.$gte = new Date(req.query.dateFrom);
        }
        if (req.query.dateTo) {
            filter.submittedAt.$lte = new Date(req.query.dateTo);
        }
    }

    // Build sort query
    const sortBy = req.query.sortBy || 'submittedAt';
    const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;
    const sort: any = {};
    sort[sortBy] = sortOrder;

    // Use aggregation for recruiter and trainer types to get user details
    let queryPromise;
    if (req.query.type === 'recruiter' || req.query.applicantType === 'recruiter') {
        const aggregationPipeline: any[] = [
            { $match: filter },
            {
                $lookup: {
                    from: 'admins',
                    localField: 'reviewedBy',
                    foreignField: '_id',
                    as: 'reviewedBy'
                }
            },
            { $unwind: { path: '$reviewedBy', preserveNullAndEmptyArrays: true } },
            {
                $lookup: {
                    from: 'recruiters',
                    localField: 'applicantId',
                    foreignField: '_id',
                    as: 'recruiter'
                }
            },
            { $unwind: { path: '$recruiter', preserveNullAndEmptyArrays: true } },
            {
                $lookup: {
                    from: 'users',
                    localField: 'recruiter.user',
                    foreignField: '_id',
                    as: 'user'
                }
            },
            { $unwind: { path: '$user', preserveNullAndEmptyArrays: true } },
            {
                $addFields: {
                    applicantDetails: {
                        name: {
                            $concat: ['$user.firstName', ' ', '$user.lastName']
                        },
                        firstName: '$user.firstName',
                        lastName: '$user.lastName',
                        email: '$user.email',
                        profileImage: '$user.profileImage',
                        company: '$recruiter.lastOrganization.name'
                    }
                }
            },
            {
                $project: {
                    'reviewedBy.firstName': 1,
                    'reviewedBy.lastName': 1,
                    'reviewedBy.email': 1,
                    'reviewedBy.adminType': 1,
                    'applicantDetails': 1,
                    'type': 1,
                    'status': 1,
                    'applicantId': 1,
                    'applicantType': 1,
                    'data': 1,
                    'originalData': 1,
                    'submittedAt': 1,
                    'reviewedAt': 1,
                    'reviewerNotes': 1,
                    'rejectionReason': 1,
                    'version': 1,
                    'isActive': 1,
                    'createdAt': 1,
                    'updatedAt': 1
                }
            },
            { $sort: sort },
            { $skip: skip },
            { $limit: limit }
        ];

        queryPromise = Promise.all([
            ApprovalModel.aggregate(aggregationPipeline),
            ApprovalModel.countDocuments(filter)
        ]);
    } else if (req.query.type === 'trainer' || req.query.applicantType === 'trainer') {
        // Use simple approach - get approvals and manually populate trainer data
        queryPromise = Promise.all([
            ApprovalModel.find(filter)
                .sort(sort)
                .skip(skip)
                .limit(limit)
                .populate('reviewedBy', 'firstName lastName email adminType'),
            ApprovalModel.countDocuments(filter)
        ]);
    } else if(req.query.type === 'job' || req.query.applicantType === 'job') {
        queryPromise = Promise.all([
            ApprovalModel.find(filter)
                .sort(sort)
                .skip(skip)
                .limit(limit)
                .populate('reviewedBy', 'firstName lastName email adminType')
                .populate({
                    path: 'applicantId',
                    select: 'firstName lastName email profileImage company title'
                })
                .populate({
                    path: 'data.postedBy',
                    select: 'firstName lastName email profileImage company'
                }),
            ApprovalModel.countDocuments(filter)
        ]);
    } else {
        queryPromise = Promise.all([
            ApprovalModel.find(filter)
                .sort(sort)
                .skip(skip)
                .limit(limit)
                .populate('reviewedBy', 'firstName lastName email adminType')
                .populate({
                    path: 'applicantId',
                    select: 'firstName lastName email profileImage company title'
                }),
            ApprovalModel.countDocuments(filter)
        ]);
    }

    queryPromise
        .then(async ([approvals, totalApprovals]) => {
            const totalPages = Math.ceil(totalApprovals / limit);
            
            // Format approvals and populate skills for trainers if needed
            const formattedApprovals = await Promise.all(
                approvals.map(async (approval) => {
                    const formatted = formatApprovalResponse(approval);
                    const applicantType = (approval.applicantType || approval.type || '').toString();
                    const rawApplicantId = (approval as any).applicantId?._id
                        ? (approval as any).applicantId._id
                        : (approval as any).applicantId;
                    const applicantId = rawApplicantId
                        ? typeof rawApplicantId === 'string'
                            ? rawApplicantId
                            : rawApplicantId.toString()
                        : null;

                    if (applicantId && applicantType) {
                        try {
                            const latestApplicantData = await fetchApplicantData(applicantId, applicantType);
                            if (latestApplicantData) {
                                formatted.data = latestApplicantData;

                                const latestApplicantDetails = buildApplicantDetails(latestApplicantData, applicantType);
                                if (latestApplicantDetails) {
                                    formatted.applicantDetails = {
                                        ...(formatted.applicantDetails || {}),
                                        ...latestApplicantDetails
                                    };
                                }

                                // Merge any applicant details provided by aggregation (e.g., recruiter pipeline)
                                if ((approval as any).applicantDetails) {
                                    formatted.applicantDetails = {
                                        ...(formatted.applicantDetails || {}),
                                        ...(approval as any).applicantDetails
                                    };
                                }
                            }
                        } catch (error) {
                            console.error('Error fetching latest applicant data:', error);
                        }
                    }
                    
                    const normalizedApplicantType = applicantType.toLowerCase();

                    if (normalizedApplicantType === 'trainer' && formatted.data) {
                        try {
                            // Populate expertise areas if they exist
                            if (formatted.data.expertiseAreas && formatted.data.expertiseAreas.length > 0) {
                                const populatedExpertiseAreas = await Promise.all(
                                    formatted.data.expertiseAreas.map(async (skillId: any) => {
                                        try {
                                            const expertiseDropdown = await DropdownModel.findOne({ 
                                                dropdownId: 'expertise-area', 
                                                isActive: true 
                                            });
                                            
                                            if (expertiseDropdown) {
                                                const expertiseValue = expertiseDropdown.values.find((v: any) => 
                                                    v._id && v._id.toString() === skillId.toString()
                                                );
                                                
                                                return {
                                                    _id: skillId.toString(),
                                                    skillName: expertiseValue ? expertiseValue.label : 'Unknown',
                                                    isActive: expertiseValue ? expertiseValue.isActive : false
                                                };
                                            }
                                            
                                            return {
                                                _id: skillId.toString(),
                                                skillName: 'Unknown',
                                                isActive: false
                                            };
                                        } catch (error) {
                                            return {
                                                _id: skillId.toString(),
                                                skillName: 'Unknown',
                                                isActive: false
                                            };
                                        }
                                    })
                                );
                                formatted.data.expertiseAreas = populatedExpertiseAreas;
                                formatted.applicantDetails = {
                                    ...(formatted.applicantDetails || {}),
                                    expertiseAreas: populatedExpertiseAreas
                                };
                            }
                        } catch (error) {
                            console.error('Error fetching trainer data:', error);
                        }
                    }
                    
                    // Handle corporate data population
                    if (normalizedApplicantType === 'corporate' && formatted.data) {
                        try {
                            const corporateData = formatted.data;
                            formatted.applicantDetails = {
                                name: corporateData.basicInformation?.companyName || 'N/A',
                                firstName: corporateData.basicInformation?.companyName || 'N/A',
                                lastName: '',
                                email: corporateData.basicInformation?.companyEmail || 'N/A',
                                profileImage: corporateData.basicInformation?.companyLogo || 'N/A',
                                companyName: corporateData.basicInformation?.companyName || 'N/A',
                                companyType: corporateData.basicInformation?.companyType || 'N/A',
                                spocName: corporateData.spocInformation?.fullName || 'N/A',
                                spocEmail: corporateData.spocInformation?.email || 'N/A'
                            };
                        } catch (error) {
                            console.error('Error processing corporate data:', error);
                        }
                    }
                    
                    // Handle recruiter data population
                    if (normalizedApplicantType === 'recruiter' && formatted.data) {
                        try {
                            const recruiterData = formatted.data;

                            formatted.applicantDetails = {
                                ...(formatted.applicantDetails || {}),
                                name: recruiterData.user?.firstName && recruiterData.user?.lastName 
                                    ? `${recruiterData.user.firstName} ${recruiterData.user.lastName}` 
                                    : (formatted.applicantDetails?.name || 'N/A'),
                                firstName: recruiterData.user?.firstName || formatted.applicantDetails?.firstName || 'N/A',
                                lastName: recruiterData.user?.lastName || formatted.applicantDetails?.lastName || 'N/A',
                                email: recruiterData.user?.email || formatted.applicantDetails?.email || 'N/A',
                                profileImage: recruiterData.user?.profileImage || formatted.applicantDetails?.profileImage || 'N/A',
                                company: recruiterData.lastOrganization?.name || formatted.applicantDetails?.company || 'N/A'
                            };
                        } catch (error) {
                            console.error('Error processing recruiter data:', error);
                        }
                    }

                    if (normalizedApplicantType === 'jobseeker' && formatted.data) {
                        formatted.applicantDetails = {
                            ...(formatted.applicantDetails || {}),
                            name: formatted.data.name || formatted.applicantDetails?.name || 'N/A',
                            firstName: formatted.data.name || formatted.applicantDetails?.firstName || 'N/A',
                            email: formatted.data.email || formatted.applicantDetails?.email || 'N/A',
                            profileImage: formatted.data.profilePicture || formatted.applicantDetails?.profileImage || 'N/A'
                        };
                    }

                    if (normalizedApplicantType === 'job' && formatted.data) {
                        formatted.applicantDetails = {
                            ...(formatted.applicantDetails || {}),
                            name: formatted.data.jobTitle || formatted.applicantDetails?.name || 'N/A',
                            firstName: formatted.data.jobTitle || formatted.applicantDetails?.firstName || 'N/A',
                            company: formatted.data.companyName || formatted.applicantDetails?.company || 'N/A'
                        };
                    }

                    if (normalizedApplicantType === 'training' && formatted.data) {
                        formatted.applicantDetails = {
                            ...(formatted.applicantDetails || {}),
                            name: formatted.data.title || formatted.applicantDetails?.name || 'N/A',
                            firstName: formatted.data.title || formatted.applicantDetails?.firstName || 'N/A',
                            provider: formatted.data.trainingProvider || formatted.applicantDetails?.provider || 'N/A',
                            email: formatted.data.contactEmail || formatted.applicantDetails?.email || 'N/A'
                        };
                    }

                    console.log('formatted ====>', formatted);
                    
                    // Handle recruiter sector specialization population
                    if (formatted.data.sectorSpecialization) {
                        console.log('formatted.data.sectorSpecialization ====>', formatted.data.sectorSpecialization);
                        formatted.data.sectorSpecialization = await Promise.all(
                            formatted.data.sectorSpecialization ? formatted.data.sectorSpecialization.map(async (specId: any) => {
                                try {
                                    const spec = await SectorSpecializationModel.findById(specId).select('name status');
                                    return {
                                        _id: specId,
                                        name: spec ? spec.name : 'Unknown',
                                        status: spec ? spec.status : 'inactive'
                                    };
                                } catch (error) {
                                    return {
                                        _id: specId,
                                        name: 'Unknown',
                                        status: 'inactive'
                                    };
                                }
                            }) : []
                        );
                    }
                    
                    // Remove the temporary flags
                    delete formatted._needsSkillPopulation;
                    delete formatted._needsSectorPopulation;
                    return formatted;
                })
            );
            
            const response: Res<ApprovalListResponse> = {
                status: true,
                message: 'Approvals retrieved successfully',
                data: {
                    approvals: formattedApprovals,
                    pagination: {
                        currentPage: page,
                        totalPages,
                        totalApprovals,
                        hasNextPage: page < totalPages,
                        hasPrevPage: page > 1
                    },
                    filters: {
                        type: req.query.type,
                        status: req.query.status,
                        applicantType: req.query.applicantType,
                        search: req.query.search
                    }
                }
            };
            res.status(ResponseCode.SUCCESS).json(response);
        })
        .catch((error) => dbError(error, res));
};

// Get single approval details
const getApprovalDetails = (
    req: Request<{ id: string }>,
    res: Response<Res<ApprovalDetailsResponse>>
): void => {
    const approvalId = req.params.id;

    ApprovalModel.findById(approvalId)
        .populate('reviewedBy', 'firstName lastName email adminType')
        .populate({
            path: 'applicantId',
            select: 'firstName lastName email companyName title status createdAt'
        })
        .then((approval) => {
            if (!approval) {
                res.status(ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Approval not found'
                });
                return;
            }

            const response: Res<ApprovalDetailsResponse> = {
                status: true,
                message: 'Approval details retrieved successfully',
                data: {
                    ...formatApprovalResponse(approval),
                    applicant: {
                        _id: approval.applicantId.toString(),
                        name: approval.data.firstName && approval.data.lastName 
                            ? `${approval.data.firstName} ${approval.data.lastName}`
                            : approval.data.companyName || approval.data.title || 'Unknown',
                        email: approval.data.email || 'N/A',
                        type: approval.applicantType,
                        status: approval.data.status || 'pending',
                        createdAt: approval.submittedAt.toISOString()
                    },
                    reviewer: approval.reviewedBy ? {
                        _id: (approval.reviewedBy as any)._id.toString(),
                        firstName: (approval.reviewedBy as any).firstName,
                        lastName: (approval.reviewedBy as any).lastName,
                        email: (approval.reviewedBy as any).email,
                        adminType: (approval.reviewedBy as any).adminType
                    } : undefined
                }
            };
            res.status(ResponseCode.SUCCESS).json(response);
        })
        .catch((error) => dbError(error, res));
};

// Update approval data (edit unapproved data)
const updateApproval = (
    req: Request<{ id: string }, any, UpdateApprovalRequest>,
    res: Response<Res<UpdateApprovalResponse>>
): void => {
    const approvalId = req.params.id;
    const currentAdmin = req.User;

    InputValidator(req.body, {
        data: 'required|object',
        notes: 'string|maxLength:1000'
    })
        .then(() => {
            ApprovalModel.findById(approvalId)
                .then((approval) => {
                    if (!approval) {
                        res.status(ResponseCode.NOT_FOUND_ERROR).json({
                            status: false,
                            message: 'Approval not found'
                        });
                        return;
                    }

                    if (approval.status !== ApprovalStatus.PENDING) {
                        res.status(ResponseCode.VALIDATION_ERROR).json({
                            status: false,
                            message: 'Can only edit pending approvals'
                        });
                        return;
                    }

                    // Update the approval data
                    approval.updateData(req.body.data);
                    if (req.body.notes) {
                        approval.reviewerNotes = req.body.notes;
                    }

                    approval.save()
                        .then((updatedApproval) => {
                            const response: Res<UpdateApprovalResponse> = {
                                status: true,
                                message: 'Approval data updated successfully',
                                data: {
                                    approval: formatApprovalResponse(updatedApproval),
                                    message: 'Approval data has been updated and is pending review again'
                                }
                            };
                            res.status(ResponseCode.SUCCESS).json(response);
                        })
                        .catch((error) => dbError(error, res));
                })
                .catch((error) => dbError(error, res));
        })
        .catch((error) => {
            res.status(ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: error
            });
        });
};

// Review approval (approve/reject)
const reviewApproval = (
    req: Request<{ id: string }, any, ReviewApprovalRequest>,
    res: Response<Res<ReviewApprovalResponse>>
): void => {
    const approvalId = req.params.id;
    const currentAdmin = req.User;

    InputValidator(req.body, {
        status: 'required|string|in:approved,rejected,hold,blocked',
        reviewerNotes: 'string|maxLength:1000',
        rejectionReason: 'string|maxLength:1000',
        holdMessage: 'string|maxLength:1000'
    })
        .then(() => {
            ApprovalModel.findById(approvalId)
                .then((approval) => {
                    if (!approval) {
                        res.status(ResponseCode.NOT_FOUND_ERROR).json({
                            status: false,
                            message: 'Approval not found'
                        });
                        return;
                    }

                    if (approval.status === ApprovalStatus.BLOCKED) {
                        res.status(ResponseCode.VALIDATION_ERROR).json({
                            status: false,
                            message: 'Cannot change status of a blocked entity. Please create a new approval if changes are needed.'
                        });
                        return;
                    }

                    const requestedStatus = req.body.status as ApprovalStatus;
                    const isBlocking = requestedStatus === ApprovalStatus.BLOCKED;

                    if (isBlocking && approval.status !== ApprovalStatus.APPROVED) {
                        res.status(ResponseCode.VALIDATION_ERROR).json({
                            status: false,
                            message: 'Only approved approvals can be blocked.'
                        });
                        return;
                    }

                    // Allow re-reviewing from rejected or hold status
                    // Only prevent re-reviewing if already approved (except when blocking)
                    if (!isBlocking && approval.status === ApprovalStatus.APPROVED) {
                        res.status(ResponseCode.VALIDATION_ERROR).json({
                            status: false,
                            message: 'Cannot change status of already approved entity. Please create a new approval if changes are needed.'
                        });
                        return;
                    }

                    // Update approval status
                    const notes = req.body.status === 'hold' && req.body.holdMessage 
                        ? req.body.holdMessage 
                        : req.body.reviewerNotes;
                    
                    approval.updateStatus(
                        requestedStatus,
                        new mongoose.Types.ObjectId(currentAdmin!._id),
                        notes,
                        req.body.rejectionReason
                    );

                    approval.save()
                        .then(async (reviewedApproval) => {
                            let action = req.body.status;
                            let message = `Approval ${action} successfully`;
                            
                            if (req.body.status === 'hold' && req.body.holdMessage) {
                                message = `Approval put on hold with message: "${req.body.holdMessage}"`;
                            } else if (req.body.reviewerNotes) {
                                message += ' with notes';
                            }
                            
                            // Update the actual entity status based on approval type
                            if (req.body.status === 'approved') {
                                try {
                                    if (approval.type === 'training') {
                                        await TrainingModel.findByIdAndUpdate(
                                            approval.applicantId,
                                            { $set: { status: 'active' } }
                                        );
                                    } else if (approval.type === 'job') {
                                        await JobModel.findByIdAndUpdate(
                                            approval.applicantId,
                                            { $set: { status: 'active' } }
                                        );
                                    } else if (approval.type === 'jobseeker') {
                                        await JobSeekerModel.findByIdAndUpdate(
                                            approval.applicantId,
                                            { $set: { status: 'active', isVerified: true } }
                                        );
                                    } else if (approval.type === 'recruiter') {
                                        await RecruiterModel.findByIdAndUpdate(
                                            approval.applicantId,
                                            { $set: { status: 'active', isVerified: true } }
                                        );
                                    } else if (approval.type === 'trainer') {
                                        await TrainerModel.findByIdAndUpdate(
                                            approval.applicantId,
                                            { $set: { status: 'active', isVerified: true } }
                                        );
                                    } else if (approval.type === 'corporate') {
                                        await CorporateModel.findByIdAndUpdate(
                                            approval.applicantId,
                                            { $set: { status: 'active', isVerified: true } }
                                        );
                                    }
                                } catch (updateError) {
                                    console.error('Error updating entity status:', updateError);
                                }
                            } else if (req.body.status === 'rejected') {
                                // ✅ Handle rejection - set status to inactive
                                try {
                                    if (approval.type === 'training') {
                                        await TrainingModel.findByIdAndUpdate(
                                            approval.applicantId,
                                            { $set: { status: 'inactive' } }
                                        );
                                    } else if (approval.type === 'job') {
                                        await JobModel.findByIdAndUpdate(
                                            approval.applicantId,
                                            { $set: { status: 'inactive' } }
                                        );
                                    } else if (approval.type === 'jobseeker') {
                                        await JobSeekerModel.findByIdAndUpdate(
                                            approval.applicantId,
                                            { $set: { status: 'inactive', isVerified: false } }
                                        );
                                    } else if (approval.type === 'recruiter') {
                                        await RecruiterModel.findByIdAndUpdate(
                                            approval.applicantId,
                                            { $set: { status: 'inactive', isVerified: false } }
                                        );
                                    } else if (approval.type === 'trainer') {
                                        await TrainerModel.findByIdAndUpdate(
                                            approval.applicantId,
                                            { $set: { status: 'inactive', isVerified: false } }
                                        );
                                    } else if (approval.type === 'corporate') {
                                        await CorporateModel.findByIdAndUpdate(
                                            approval.applicantId,
                                            { $set: { status: 'inactive', isVerified: false } }
                                        );
                                    }
                                } catch (updateError) {
                                    console.error('Error updating entity status on rejection:', updateError);
                                }
                            } else if (req.body.status === 'blocked') {
                                try {
                                    if (approval.type === 'training') {
                                        await TrainingModel.findByIdAndUpdate(
                                            approval.applicantId,
                                            { $set: { status: 'blocked' } }
                                        );
                                    } else if (approval.type === 'job') {
                                        await JobModel.findByIdAndUpdate(
                                            approval.applicantId,
                                            { $set: { status: 'blocked' } }
                                        );
                                    } else if (approval.type === 'jobseeker') {
                                        await JobSeekerModel.findByIdAndUpdate(
                                            approval.applicantId,
                                            { $set: { status: 'blocked', isVerified: false } }
                                        );
                                    } else if (approval.type === 'recruiter') {
                                        await RecruiterModel.findByIdAndUpdate(
                                            approval.applicantId,
                                            { $set: { status: 'blocked', isVerified: false } }
                                        );
                                    } else if (approval.type === 'trainer') {
                                        await TrainerModel.findByIdAndUpdate(
                                            approval.applicantId,
                                            { $set: { status: 'blocked', isVerified: false } }
                                        );
                                    } else if (approval.type === 'corporate') {
                                        await CorporateModel.findByIdAndUpdate(
                                            approval.applicantId,
                                            { $set: { status: 'blocked', isVerified: false } }
                                        );
                                    }
                                } catch (updateError) {
                                    console.error('Error blocking entity status:', updateError);
                                }
                            } else if (req.body.status === 'hold') {
                                // ✅ Handle hold - keep status as pending but mark as on hold
                                try {
                                    // For hold, we keep the entity in pending state
                                    // The hold status is tracked in the approval document itself
                                    // Optionally, you can add a holdReason or holdMessage field to entities
                                    
                                    // For now, entities remain in 'pending' state when on hold
                                    // No status update needed - they stay pending until approved/rejected
                                    console.log(`Approval for ${approval.type} put on hold. Entity remains in pending state.`);
                                } catch (updateError) {
                                    console.error('Error handling hold status:', updateError);
                                }
                            }
                            
                            const response: Res<ReviewApprovalResponse> = {
                                status: true,
                                message: message,
                                data: {
                                    approval: formatApprovalResponse(reviewedApproval),
                                    message: `Approval has been ${action}${req.body.reviewerNotes ? ' with notes' : ''}`,
                                    action
                                }
                            };
                            res.status(ResponseCode.SUCCESS).json(response);
                        })
                        .catch((error) => dbError(error, res));
                })
                .catch((error) => dbError(error, res));
        })
        .catch((error) => {
            res.status(ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: error
            });
        });
};

// Bulk review approvals
const bulkReviewApprovals = (
    req: Request<any, any, BulkApprovalRequest>,
    res: Response<Res<BulkApprovalResponse>>
): void => {
    const currentAdmin = req.User;

    InputValidator(req.body, {
        approvalIds: 'required|array',
        status: 'required|string|in:approved,rejected,hold',
        reviewerNotes: 'string|maxLength:1000',
        rejectionReason: 'string|maxLength:1000',
        holdMessage: 'string|maxLength:1000'
    })
        .then(() => {
            const { approvalIds, status, reviewerNotes, rejectionReason, holdMessage } = req.body;
            const results: any[] = [];
            let successful = 0;
            let failed = 0;

            const processApproval = async (approvalId: string) => {
                try {
                    const approval = await ApprovalModel.findById(approvalId);
                    if (!approval) {
                        results.push({
                            approvalId,
                            success: false,
                            message: 'Approval not found'
                        });
                        failed++;
                        return;
                    }

                    if (approval.status !== ApprovalStatus.PENDING) {
                        results.push({
                            approvalId,
                            success: false,
                            message: 'Approval has already been reviewed'
                        });
                        failed++;
                        return;
                    }

                    const notes = status === 'hold' && holdMessage 
                        ? holdMessage 
                        : reviewerNotes;
                    
                    approval.updateStatus(
                        status as ApprovalStatus,
                        new mongoose.Types.ObjectId(currentAdmin!._id),
                        notes,
                        rejectionReason
                    );

                    await approval.save();
                    
                    // Update the actual entity status if approved
                    if (status === 'approved') {
                        try {
                            if (approval.type === 'training') {
                                await TrainingModel.findByIdAndUpdate(
                                    approval.applicantId,
                                    { $set: { status: 'active' } }
                                );
                            } else if (approval.type === 'job') {
                                await JobModel.findByIdAndUpdate(
                                    approval.applicantId,
                                    { $set: { status: 'active' } }
                                );
                            }
                        } catch (updateError) {
                            console.error('Error updating entity status:', updateError);
                        }
                    }
                    
                    let message = `Approval ${status} successfully`;
                    if (status === 'hold' && holdMessage) {
                        message = `Approval put on hold with message: "${holdMessage}"`;
                    }
                    
                    results.push({
                        approvalId,
                        success: true,
                        message: message
                    });
                    successful++;
                } catch (error) {
                    results.push({
                        approvalId,
                        success: false,
                        message: 'Error processing approval'
                    });
                    failed++;
                }
            };

            // Process all approvals
            Promise.all(approvalIds.map((id: mongoose.Types.ObjectId) => processApproval(id.toString())))
                .then(() => {
                    const response: Res<BulkApprovalResponse> = {
                        status: true,
                        message: `Bulk review completed: ${successful} successful, ${failed} failed`,
                        data: {
                            successful,
                            failed,
                            results,
                            message: `Processed ${approvalIds.length} approvals`
                        }
                    };
                    res.status(ResponseCode.SUCCESS).json(response);
                })
                .catch((error) => dbError(error, res));
        })
        .catch((error) => {
            res.status(ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: error
            });
        });
};

// Get approval statistics
const getApprovalStats = (
    req: Request<any, any, any, ApprovalStatsRequest>,
    res: Response<Res<ApprovalStatsResponse>>
): void => {
    const filter: any = { isActive: true };
    if (req.query.type) filter.type = req.query.type;
    
    // Date range filter
    if (req.query.dateFrom || req.query.dateTo) {
        filter.submittedAt = {};
        if (req.query.dateFrom) {
            filter.submittedAt.$gte = new Date(req.query.dateFrom);
        }
        if (req.query.dateTo) {
            filter.submittedAt.$lte = new Date(req.query.dateTo);
        }
    }

    Promise.all([
        ApprovalModel.countDocuments(filter),
        ApprovalModel.countDocuments({ ...filter, status: ApprovalStatus.PENDING }),
        ApprovalModel.countDocuments({ ...filter, status: ApprovalStatus.APPROVED }),
        ApprovalModel.countDocuments({ ...filter, status: ApprovalStatus.REJECTED }),
        ApprovalModel.countDocuments({ ...filter, status: ApprovalStatus.HOLD }),
        ApprovalModel.countDocuments({ ...filter, status: ApprovalStatus.BLOCKED }),
        ApprovalModel.aggregate([
            { $match: filter },
            {
                $group: {
                    _id: { type: '$type', status: '$status' },
                    count: { $sum: 1 }
                }
            },
            {
                $group: {
                    _id: '$_id.type',
                    statuses: {
                        $push: {
                            status: '$_id.status',
                            count: '$count'
                        }
                    },
                    total: { $sum: '$count' }
                }
            }
        ]),
        ApprovalModel.find(filter)
            .sort({ submittedAt: -1 })
            .limit(10)
            .populate('reviewedBy', 'firstName lastName email'),
        ApprovalModel.aggregate([
            { $match: filter },
            {
                $group: {
                    _id: {
                        year: { $year: '$submittedAt' },
                        week: { $week: '$submittedAt' }
                    },
                    pending: {
                        $sum: { $cond: [{ $eq: ['$status', ApprovalStatus.PENDING] }, 1, 0] }
                    },
                    approved: {
                        $sum: { $cond: [{ $eq: ['$status', ApprovalStatus.APPROVED] }, 1, 0] }
                    },
                    rejected: {
                        $sum: { $cond: [{ $eq: ['$status', ApprovalStatus.REJECTED] }, 1, 0] }
                    },
                    hold: {
                        $sum: { $cond: [{ $eq: ['$status', ApprovalStatus.HOLD] }, 1, 0] }
                    },
                    blocked: {
                        $sum: { $cond: [{ $eq: ['$status', ApprovalStatus.BLOCKED] }, 1, 0] }
                    }
                }
            },
            { $sort: { '_id.year': -1, '_id.week': -1 } },
            { $limit: 12 }
        ]),
        ApprovalModel.aggregate([
            { $match: filter },
            {
                $group: {
                    _id: {
                        year: { $year: '$submittedAt' },
                        month: { $month: '$submittedAt' }
                    },
                    pending: {
                        $sum: { $cond: [{ $eq: ['$status', ApprovalStatus.PENDING] }, 1, 0] }
                    },
                    approved: {
                        $sum: { $cond: [{ $eq: ['$status', ApprovalStatus.APPROVED] }, 1, 0] }
                    },
                    rejected: {
                        $sum: { $cond: [{ $eq: ['$status', ApprovalStatus.REJECTED] }, 1, 0] }
                    },
                    hold: {
                        $sum: { $cond: [{ $eq: ['$status', ApprovalStatus.HOLD] }, 1, 0] }
                    },
                    blocked: {
                        $sum: { $cond: [{ $eq: ['$status', ApprovalStatus.BLOCKED] }, 1, 0] }
                    }
                }
            },
            { $sort: { '_id.year': -1, '_id.month': -1 } },
            { $limit: 12 }
        ])
    ])
        .then(([
            totalApprovals,
            pendingApprovals,
            approvedApprovals,
            rejectedApprovals,
            holdApprovals,
            blockedApprovals,
            typeDistribution,
            recentActivity,
            weeklyStats,
            monthlyStats
        ]) => {
            const response: Res<ApprovalStatsResponse> = {
                status: true,
                message: 'Approval statistics retrieved successfully',
                data: {
                    totalApprovals,
                    pendingApprovals,
                    approvedApprovals,
                    rejectedApprovals,
                    holdApprovals,
                    blockedApprovals,
                    typeDistribution: typeDistribution.map((item: any) => ({
                        type: item._id,
                        pending: item.statuses.find((s: any) => s.status === ApprovalStatus.PENDING)?.count || 0,
                        approved: item.statuses.find((s: any) => s.status === ApprovalStatus.APPROVED)?.count || 0,
                        rejected: item.statuses.find((s: any) => s.status === ApprovalStatus.REJECTED)?.count || 0,
                        hold: item.statuses.find((s: any) => s.status === ApprovalStatus.HOLD)?.count || 0,
                        blocked: item.statuses.find((s: any) => s.status === ApprovalStatus.BLOCKED)?.count || 0,
                        total: item.total
                    })),
                    recentActivity: recentActivity.map(approval => formatApprovalResponse(approval)),
                    weeklyStats: weeklyStats.map((item: any) => ({
                        week: `Week ${item._id.week}, ${item._id.year}`,
                        pending: item.pending,
                        approved: item.approved,
                        rejected: item.rejected,
                        hold: item.hold,
                        blocked: item.blocked
                    })),
                    monthlyStats: monthlyStats.map((item: any) => ({
                        month: `${item._id.year}-${String(item._id.month).padStart(2, '0')}`,
                        pending: item.pending,
                        approved: item.approved,
                        rejected: item.rejected,
                        hold: item.hold,
                        blocked: item.blocked
                    }))
                }
            };
            res.status(ResponseCode.SUCCESS).json(response);
        })
        .catch((error) => dbError(error, res));
};

// Get approval dashboard
const getApprovalDashboard = (
    req: Request,
    res: Response<Res<ApprovalDashboardResponse>>
): void => {
    Promise.all([
        // Get basic stats
        ApprovalModel.countDocuments({ isActive: true }),
        ApprovalModel.countDocuments({ isActive: true, status: ApprovalStatus.PENDING }),
        ApprovalModel.countDocuments({ isActive: true, status: ApprovalStatus.APPROVED }),
        ApprovalModel.countDocuments({ isActive: true, status: ApprovalStatus.REJECTED }),
        ApprovalModel.countDocuments({ isActive: true, status: ApprovalStatus.HOLD }),
        ApprovalModel.countDocuments({ isActive: true, status: ApprovalStatus.BLOCKED }),
        
        // Get recent approvals
        ApprovalModel.find({ isActive: true })
            .sort({ submittedAt: -1 })
            .limit(10)
            .populate('reviewedBy', 'firstName lastName email'),
            
        // Get pending by type
        ApprovalModel.aggregate([
            { $match: { isActive: true, status: ApprovalStatus.PENDING } },
            {
                $group: {
                    _id: '$type',
                    count: { $sum: 1 },
                    oldestSubmission: { $min: '$submittedAt' }
                }
            }
        ]),
        
        // Get reviewer activity
        ApprovalModel.aggregate([
            { $match: { isActive: true, reviewedBy: { $exists: true } } },
            {
                $group: {
                    _id: '$reviewedBy',
                    approvalsReviewed: { $sum: 1 },
                    lastActivity: { $max: '$reviewedAt' }
                }
            },
            { $lookup: {
                from: 'admins',
                localField: '_id',
                foreignField: '_id',
                as: 'reviewer'
            }},
            { $unwind: '$reviewer' },
            { $sort: { approvalsReviewed: -1 } },
            { $limit: 10 }
        ])
    ])
        .then(([
            totalApprovals,
            pendingApprovals,
            approvedApprovals,
            rejectedApprovals,
            holdApprovals,
            blockedApprovals,
            recentApprovals,
            pendingByType,
            reviewerActivity
        ]) => {
            const response: Res<ApprovalDashboardResponse> = {
                status: true,
                message: 'Approval dashboard retrieved successfully',
                data: {
                    stats: {
                        totalApprovals,
                        pendingApprovals,
                        approvedApprovals,
                        rejectedApprovals,
                        holdApprovals,
                        blockedApprovals,
                        typeDistribution: [],
                        recentActivity: recentApprovals.map(approval => formatApprovalResponse(approval)),
                        weeklyStats: [],
                        monthlyStats: []
                    },
                    recentApprovals: recentApprovals.map(approval => formatApprovalResponse(approval)),
                    pendingByType: pendingByType.map((item: any) => ({
                        type: item._id,
                        count: item.count,
                        oldestSubmission: item.oldestSubmission.toISOString()
                    })),
                    reviewerActivity: reviewerActivity.map((item: any) => ({
                        reviewerId: item._id.toString(),
                        reviewerName: `${item.reviewer.firstName} ${item.reviewer.lastName}`,
                        approvalsReviewed: item.approvalsReviewed,
                        lastActivity: item.lastActivity.toISOString()
                    }))
                }
            };
            res.status(ResponseCode.SUCCESS).json(response);
        })
        .catch((error) => dbError(error, res));
};

const ApprovalManagementController = {
    createApproval,
    getAllApprovals,
    getApprovalDetails,
    updateApproval,
    reviewApproval,
    bulkReviewApprovals,
    getApprovalStats,
    getApprovalDashboard
};

export default ApprovalManagementController;

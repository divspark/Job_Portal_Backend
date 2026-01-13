import { Request, Response } from 'express';
import mongoose from 'mongoose';
import RecruiterModel from '../../Model/Recruiter';
import UserModel from '../../Model/User';
import JobApplicationModel from '../../Model/JobApplication';
import SectorSpecializationModel from '../../Model/SectorSpecialization';
import { Res } from '../../Lib/DataTypes/Common';
import { ResponseCode } from '../../Lib/Utils/ResponseCode';
import { dbError } from '../../Lib/Utils/ErrorHandler';

// Get all recruiters with filters and pagination
const getAllRecruiters = (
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
            experience,
            location,
            search,
            sortBy = 'createdAt',
            sortOrder = 'desc'
        } = req.query;

        // Build filter object
        const filter: any = {};

        if (status) {
            filter.status = status; // ✅ Use status field directly (active, inactive, pending)
        }

        // Support both 'verification' and 'isVerified' parameters
        if (verification) {
            if (verification === 'verified') filter.isVerified = true;
            else if (verification === 'unverified') filter.isVerified = false;
        } else if (isVerified !== undefined) {
            filter.isVerified = String(isVerified) === 'true';
        }

        if (experience) filter.experience = new RegExp(experience as string, 'i');
        if (location) filter.location = new RegExp(location as string, 'i');

        // Note: Search by firstName/lastName requires aggregation since they're in the User model
        // For now, search only works for fields in Recruiter model
        if (search) {
            const searchRegex = new RegExp(search as string, 'i');
            filter.$or = [
                { company: searchRegex },
                { 'currentAddress.city': searchRegex },
                { 'permanentAddress.city': searchRegex }
            ];
        }

        // Build sort object
        const sort: any = {};
        sort[sortBy as string] = sortOrder === 'asc' ? 1 : -1;

        const pageNum = parseInt(String(page));
        const limitNum = parseInt(String(limit));
        const skip = (pageNum - 1) * limitNum;

        // If search is provided, use aggregation to search in User model fields
        let recruitersPromise;
        if (search) {
            const searchRegex = new RegExp(search as string, 'i');
            recruitersPromise = RecruiterModel.aggregate([
                {
                    $lookup: {
                        from: 'users',
                        localField: 'user',
                        foreignField: '_id',
                        as: 'userDetails'
                    }
                },
                { $unwind: { path: '$userDetails', preserveNullAndEmptyArrays: true } },
                {
                    $match: {
                        ...filter,
                        $or: [
                            { 'userDetails.firstName': searchRegex },
                            { 'userDetails.lastName': searchRegex },
                            { 'userDetails.email': searchRegex },
                            { company: searchRegex },
                            { 'currentAddress.city': searchRegex }
                        ]
                    }
                },
                { $sort: sort },
                { $skip: skip },
                { $limit: limitNum },
                {
                    $lookup: {
                        from: 'sectorspecializations',
                        localField: 'sectorSpecialization',
                        foreignField: '_id',
                        as: 'sectorSpecializationDetails'
                    }
                },
                {
                    $project: {
                        _id: 1,
                        user: '$userDetails',
                        phone: 1,
                        currentAddress: 1,
                        permanentAddress: 1,
                        company: 1,
                        totalExperience: 1,
                        sectorSpecialization: '$sectorSpecializationDetails',
                        lastOrganization: 1,
                        about: 1,
                        kycDetails: 1,
                        isVerified: 1,
                        status: 1,
                        signupProgress: 1,
                        completedStages: 1,
                        currentStage: 1,
                        createdAt: 1,
                        updatedAt: 1
                    }
                }
            ]);
        } else {
            recruitersPromise = RecruiterModel.find(filter)
                .populate('user', 'firstName lastName email profileImage')
                .populate('sectorSpecialization', 'name status')
                .select('-password')
                .sort(sort)
                .skip(skip)
                .limit(limitNum);
        }

        // Execute query with pagination
        Promise.all([
            recruitersPromise,
            RecruiterModel.countDocuments(filter)
        ])
            .then(async ([recruiters, totalRecruiters]) => {
                const totalPages = Math.ceil(totalRecruiters / limitNum);

                // Ensure recruiters is an array
                if (!Array.isArray(recruiters)) {
                    console.error('Recruiters is not an array:', recruiters);
                    throw new Error('Invalid recruiters data structure');
                }

                // Get candidate counts for all recruiters
                // Filter out null/undefined recruiters first
                const validRecruiters = recruiters.filter((r: any) => r && r._id);
                
                // Log if we found any null values
                if (validRecruiters.length !== recruiters.length) {
                    console.log(`Filtered out ${recruiters.length - validRecruiters.length} null/invalid recruiters`);
                }
                
                const recruiterIds = validRecruiters.map((r: any) => r._id);
                const candidateCounts = await JobApplicationModel.aggregate([
                    {
                        $match: {
                            recruiterId: { $in: recruiterIds },
                            isActive: true
                        }
                    },
                    {
                        $group: {
                            _id: '$recruiterId',
                            totalCandidates: { $sum: 1 }
                        }
                    }
                ]).catch((error: any) => {
                    console.error('Error in candidate counts aggregation:', error);
                    return []; // Return empty array if aggregation fails
                });

                // Create map for quick lookup
                const candidateCountMap = new Map(
                    candidateCounts.filter((c: any) => c && c._id).map((c: any) => [c._id.toString(), c.totalCandidates])
                );

                // Format recruiters data (use validRecruiters to avoid null values)
                const formattedRecruiters = validRecruiters.map((recruiter: any) => {
                    const user = recruiter.user;
                    const recruiterId = recruiter._id.toString();
                    
                    return {
                        _id: recruiterId,
                        name: user ? `${user.firstName} ${user.lastName}` : 'N/A',
                        firstName: user?.firstName || '',
                        lastName: user?.lastName || '',
                        email: user?.email || '',
                        profileImage: user?.profileImage || '',
                        phone: recruiter.phone || null,
                        company: recruiter.lastOrganization?.name || 'N/A',
                        experience: recruiter.totalExperience || 0,
                        experienceLevel: recruiter.experienceLevel || [],
                        location: recruiter.currentAddress?.city || recruiter.permanentAddress?.city || 'N/A',
                        specializations: recruiter.sectorSpecialization ? recruiter.sectorSpecialization.filter((spec: any) => spec && spec._id).map((spec: any) => ({
                            _id: spec._id,
                            name: spec.name,
                            status: spec.status
                        })) : [],
                        totalCandidates: candidateCountMap.get(recruiterId) || 0,
                        isActive: recruiter.status === 'active',
                        isVerified: recruiter.isVerified,
                        status: recruiter.status || 'pending',
                        verificationStatus: recruiter.isVerified ? 'verified' : 'unverified',
                        signupProgress: recruiter.signupProgress || 0,
                        createdAt: recruiter.createdAt.toISOString(),
                        updatedAt: recruiter.updatedAt.toISOString()
                    };
                });

                res.status(ResponseCode.SUCCESS).json({
                    status: true,
                    message: 'Recruiters retrieved successfully',
                    data: {
                        recruiters: formattedRecruiters,
                        pagination: {
                            currentPage: pageNum,
                            totalPages,
                            total: totalRecruiters,
                            limit: limitNum,
                            hasNextPage: pageNum < totalPages,
                            hasPrevPage: pageNum > 1
                        }
                    }
                });
            })
            .catch((error: any) => {
                console.error('Error in getAllRecruiters Promise.all:', error);
                console.error('Error stack:', error.stack);
                dbError(error, res);
            });
    } catch (error: any) {
        console.error('Error in getAllRecruiters try block:', error);
        res.status(ResponseCode.SERVER_ERROR).json({
            status: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Get recruiter details by ID
const getRecruiterDetails = (
    req: Request,
    res: Response<Res<any>>
): void => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            res.status(ResponseCode.BAD_REQUEST).json({
                status: false,
                message: 'Invalid recruiter ID'
            });
            return;
        }

        RecruiterModel.findById(id)
            .populate('user', 'firstName lastName email profileImage')
            .populate('sectorSpecialization', 'name status')
            .select('-password')
            .then(async (recruiter: any) => {
                if (!recruiter) {
                    res.status(ResponseCode.NOT_FOUND_ERROR).json({
                        status: false,
                        message: 'Recruiter not found'
                    });
                    return;
                }

                // Get candidate count for this recruiter
                const candidateCount = await JobApplicationModel.countDocuments({
                    recruiterId: recruiter._id,
                    isActive: true
                });

                // Get application statistics
                const applicationStats = await JobApplicationModel.aggregate([
                    {
                        $match: {
                            recruiterId: recruiter._id,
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

                const appStats = applicationStats[0] || {
                    totalApplications: 0,
                    pending: 0,
                    shortlisted: 0,
                    interviewScheduled: 0,
                    hired: 0,
                    rejected: 0
                };

                const user = recruiter.user;
                
                // Debug logging for missing fields
                console.log('🔍 DEBUG: Recruiter Details for ID:', id);
                console.log('🔍 DEBUG: joinReason:', recruiter.joinReason);
                console.log('🔍 DEBUG: jobSource:', recruiter.jobSource);
                console.log('🔍 DEBUG: Full recruiter object keys:', Object.keys(recruiter.toObject()));
                
                // Handle case where user is not populated or is just an ID
                let firstName = '';
                let lastName = '';
                let email = '';
                let profileImage = '';
                
                if (user && typeof user === 'object' && user.firstName) {
                    // User is properly populated
                    firstName = user.firstName;
                    lastName = user.lastName;
                    email = user.email;
                    profileImage = user.profileImage || '';
                } else if (user && typeof user === 'string') {
                    // User is just an ID, try to populate it manually
                    try {
                        const populatedUser = await UserModel.findById(user).select('firstName lastName email profileImage');
                        if (populatedUser) {
                            firstName = populatedUser.firstName;
                            lastName = populatedUser.lastName;
                            email = populatedUser.email;
                            profileImage = populatedUser.profileImage || '';
                        }
                    } catch (error) {
                        console.error('Error populating user:', error);
                    }
                }
                
                const formattedRecruiter = {
                    _id: recruiter._id.toString(),
                    
                    // User Information
                    name: firstName && lastName ? `${firstName} ${lastName}` : 'N/A',
                    firstName: firstName,
                    lastName: lastName,
                    email: email,
                    profileImage: profileImage,
                    
                    // Contact
                    phone: recruiter.phone || null,
                    
                    // Address
                    currentAddress: recruiter.currentAddress || null,
                    permanentAddress: recruiter.permanentAddress || null,
                    location: recruiter.currentAddress?.city || recruiter.permanentAddress?.city || 'N/A',
                    
                    // Professional
                    company: recruiter.lastOrganization?.name || 'N/A',
                    totalExperience: recruiter.totalExperience || 0,
                    experienceLevel: recruiter.experienceLevel || [],
                    
                    // Last Organization
                    lastOrganization: recruiter.lastOrganization ? {
                        name: recruiter.lastOrganization.name,
                        position: recruiter.lastOrganization.position,
                        employmentType: recruiter.lastOrganization.employmentType,
                        startYear: recruiter.lastOrganization.startYear
                    } : null,
                    
                    // Education
                    latestQualification: recruiter.latestQualification || '',
                    
                    // Skills & Specialization - Manually fetch sector specialization details
                    sectorSpecialization: await Promise.all(
                        recruiter.sectorSpecialization ? recruiter.sectorSpecialization.filter((specId: any) => specId).map(async (specId: any) => {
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
                    ),
                    otherSectorSpecification: recruiter.otherSectorSpecification || '',
                    
                    // Documents
                    resume: recruiter.resume || '',
                    relievingLetter: recruiter.relievingLetter || '',
                    kycDetails: recruiter.kycDetails || null,
                    
                    // Documents Array (for easy frontend access)
                    documents: {
                        resume: recruiter.resume || '',
                        panCard: recruiter.kycDetails?.panDetails?.image || '',
                        aadharCard: recruiter.kycDetails?.aadharDetails?.image || '',
                        cancelledCheque: recruiter.kycDetails?.cancelChequeOrPassbookImage || '',
                        relievingLetter: recruiter.relievingLetter || ''
                    },
                    
                    // Social
                    linkedinProfile: recruiter.linkedinProfile || '',
                    
                    // Family
                    fatherName: recruiter.fatherName || '',
                    motherName: recruiter.motherName || '',
                    
                    // Medical
                    hasMedicalProblem: recruiter.hasMedicalProblem || false,
                    medicalProblemDetails: recruiter.medicalProblemDetails || '',
                    
                    // Additional
                    about: recruiter.about || '',
                    joinReason: recruiter.joinReason || '',
                    whyYouWantToJoin: recruiter.joinReason || '', // Alternative field name for frontend compatibility
                    monthlyClosures: recruiter.monthlyClosures || 0,
                    jobSource: recruiter.jobSource || '',
                    howDidYouKnowAboutThisJob: recruiter.jobSource || '', // Alternative field name for frontend compatibility
                    references: recruiter.references ? recruiter.references.map((ref: any) => ({
                        name: ref.name,
                        contactNo: ref.contactNo,
                        organization: ref.organization,
                        designation: ref.designation
                    })) : [],
                    
                    // Status
                    isActive: recruiter.status === 'active',
                    isVerified: recruiter.isVerified,
                    status: recruiter.status || 'pending',
                    verificationStatus: recruiter.isVerified ? 'verified' : 'unverified',
                    signupProgress: recruiter.signupProgress || 0,
                    completedStages: recruiter.completedStages || [],
                    currentStage: recruiter.currentStage || 1,
                    
                    // Candidate Statistics
                    totalCandidates: candidateCount,
                    totalApplications: appStats.totalApplications,
                    acceptedCandidates: appStats.hired,
                    rejectedCandidates: appStats.rejected,
                    holdUnderReview: appStats.pending,
                    
                    // Detailed stats
                    applicationStats: {
                        total: appStats.totalApplications,
                        pending: appStats.pending,
                        shortlisted: appStats.shortlisted,
                        interviewScheduled: appStats.interviewScheduled,
                        hired: appStats.hired,
                        rejected: appStats.rejected
                    },
                    
                    // Timestamps
                    createdAt: recruiter.createdAt.toISOString(),
                    updatedAt: recruiter.updatedAt.toISOString()
                };

                res.status(ResponseCode.SUCCESS).json({
                    status: true,
                    message: 'Recruiter details retrieved successfully',
                    data: {
                        recruiter: formattedRecruiter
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

// Get recruiter statistics
const getRecruiterStats = (
    req: Request,
    res: Response<Res<any>>
): void => {
    try {
        Promise.all([
            RecruiterModel.countDocuments(),
            RecruiterModel.countDocuments({ isActive: true }),
            RecruiterModel.countDocuments({ isVerified: true }),
            RecruiterModel.aggregate([
                {
                    $group: {
                        _id: '$experience',
                        count: { $sum: 1 }
                    }
                },
                { $sort: { count: -1 } },
                { $limit: 10 }
            ]),
            RecruiterModel.aggregate([
                {
                    $group: {
                        _id: '$company',
                        count: { $sum: 1 }
                    }
                },
                { $sort: { count: -1 } },
                { $limit: 10 }
            ]),
            RecruiterModel.aggregate([
                {
                    $group: {
                        _id: '$location',
                        count: { $sum: 1 }
                    }
                },
                { $sort: { count: -1 } },
                { $limit: 10 }
            ]),
            RecruiterModel.aggregate([
                { $unwind: '$specializations' },
                {
                    $group: {
                        _id: '$specializations',
                        count: { $sum: 1 }
                    }
                },
                { $sort: { count: -1 } },
                { $limit: 10 }
            ])
        ])
            .then(([total, active, verified, experiences, companies, locations, specializations]) => {
                res.status(ResponseCode.SUCCESS).json({
                    status: true,
                    message: 'Recruiter statistics retrieved successfully',
                    data: {
                        statistics: {
                            total,
                            active,
                            inactive: total - active,
                            verified,
                            unverified: total - verified,
                            byExperience: experiences.map((item: any) => ({
                                experience: item._id,
                                count: item.count
                            })),
                            byCompany: companies.map((item: any) => ({
                                company: item._id,
                                count: item.count
                            })),
                            byLocation: locations.map((item: any) => ({
                                location: item._id,
                                count: item.count
                            })),
                            bySpecialization: specializations.map((item: any) => ({
                                specialization: item._id,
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

const RecruiterListManagementController = {
    getAllRecruiters,
    getRecruiterDetails,
    getRecruiterStats
};

export default RecruiterListManagementController;

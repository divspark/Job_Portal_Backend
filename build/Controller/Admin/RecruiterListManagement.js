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
const Recruiter_1 = __importDefault(require("../../Model/Recruiter"));
const User_1 = __importDefault(require("../../Model/User"));
const JobApplication_1 = __importDefault(require("../../Model/JobApplication"));
const SectorSpecialization_1 = __importDefault(require("../../Model/SectorSpecialization"));
const ResponseCode_1 = require("../../Lib/Utils/ResponseCode");
const ErrorHandler_1 = require("../../Lib/Utils/ErrorHandler");
// Get all recruiters with filters and pagination
const getAllRecruiters = (req, res) => {
    try {
        const { page = 1, limit = 20, status, verification, isVerified, experience, location, search, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;
        // Build filter object
        const filter = {};
        if (status) {
            filter.status = status; // ✅ Use status field directly (active, inactive, pending)
        }
        // Support both 'verification' and 'isVerified' parameters
        if (verification) {
            if (verification === 'verified')
                filter.isVerified = true;
            else if (verification === 'unverified')
                filter.isVerified = false;
        }
        else if (isVerified !== undefined) {
            filter.isVerified = String(isVerified) === 'true';
        }
        if (experience)
            filter.experience = new RegExp(experience, 'i');
        if (location)
            filter.location = new RegExp(location, 'i');
        // Note: Search by firstName/lastName requires aggregation since they're in the User model
        // For now, search only works for fields in Recruiter model
        if (search) {
            const searchRegex = new RegExp(search, 'i');
            filter.$or = [
                { company: searchRegex },
                { 'currentAddress.city': searchRegex },
                { 'permanentAddress.city': searchRegex }
            ];
        }
        // Build sort object
        const sort = {};
        sort[sortBy] = sortOrder === 'asc' ? 1 : -1;
        const pageNum = parseInt(String(page));
        const limitNum = parseInt(String(limit));
        const skip = (pageNum - 1) * limitNum;
        // If search is provided, use aggregation to search in User model fields
        let recruitersPromise;
        if (search) {
            const searchRegex = new RegExp(search, 'i');
            recruitersPromise = Recruiter_1.default.aggregate([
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
                    $match: Object.assign(Object.assign({}, filter), { $or: [
                            { 'userDetails.firstName': searchRegex },
                            { 'userDetails.lastName': searchRegex },
                            { 'userDetails.email': searchRegex },
                            { company: searchRegex },
                            { 'currentAddress.city': searchRegex }
                        ] })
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
        }
        else {
            recruitersPromise = Recruiter_1.default.find(filter)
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
            Recruiter_1.default.countDocuments(filter)
        ])
            .then((_a) => __awaiter(void 0, [_a], void 0, function* ([recruiters, totalRecruiters]) {
            const totalPages = Math.ceil(totalRecruiters / limitNum);
            // Ensure recruiters is an array
            if (!Array.isArray(recruiters)) {
                console.error('Recruiters is not an array:', recruiters);
                throw new Error('Invalid recruiters data structure');
            }
            // Get candidate counts for all recruiters
            // Filter out null/undefined recruiters first
            const validRecruiters = recruiters.filter((r) => r && r._id);
            // Log if we found any null values
            if (validRecruiters.length !== recruiters.length) {
                console.log(`Filtered out ${recruiters.length - validRecruiters.length} null/invalid recruiters`);
            }
            const recruiterIds = validRecruiters.map((r) => r._id);
            const candidateCounts = yield JobApplication_1.default.aggregate([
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
            ]).catch((error) => {
                console.error('Error in candidate counts aggregation:', error);
                return []; // Return empty array if aggregation fails
            });
            // Create map for quick lookup
            const candidateCountMap = new Map(candidateCounts.filter((c) => c && c._id).map((c) => [c._id.toString(), c.totalCandidates]));
            // Format recruiters data (use validRecruiters to avoid null values)
            const formattedRecruiters = validRecruiters.map((recruiter) => {
                var _a, _b, _c;
                const user = recruiter.user;
                const recruiterId = recruiter._id.toString();
                return {
                    _id: recruiterId,
                    name: user ? `${user.firstName} ${user.lastName}` : 'N/A',
                    firstName: (user === null || user === void 0 ? void 0 : user.firstName) || '',
                    lastName: (user === null || user === void 0 ? void 0 : user.lastName) || '',
                    email: (user === null || user === void 0 ? void 0 : user.email) || '',
                    profileImage: (user === null || user === void 0 ? void 0 : user.profileImage) || '',
                    phone: recruiter.phone || null,
                    company: ((_a = recruiter.lastOrganization) === null || _a === void 0 ? void 0 : _a.name) || 'N/A',
                    experience: recruiter.totalExperience || 0,
                    experienceLevel: recruiter.experienceLevel || [],
                    location: ((_b = recruiter.currentAddress) === null || _b === void 0 ? void 0 : _b.city) || ((_c = recruiter.permanentAddress) === null || _c === void 0 ? void 0 : _c.city) || 'N/A',
                    specializations: recruiter.sectorSpecialization ? recruiter.sectorSpecialization.filter((spec) => spec && spec._id).map((spec) => ({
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
            res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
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
        }))
            .catch((error) => {
            console.error('Error in getAllRecruiters Promise.all:', error);
            console.error('Error stack:', error.stack);
            (0, ErrorHandler_1.dbError)(error, res);
        });
    }
    catch (error) {
        console.error('Error in getAllRecruiters try block:', error);
        res.status(ResponseCode_1.ResponseCode.SERVER_ERROR).json({
            status: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};
// Get recruiter details by ID
const getRecruiterDetails = (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose_1.default.Types.ObjectId.isValid(id)) {
            res.status(ResponseCode_1.ResponseCode.BAD_REQUEST).json({
                status: false,
                message: 'Invalid recruiter ID'
            });
            return;
        }
        Recruiter_1.default.findById(id)
            .populate('user', 'firstName lastName email profileImage')
            .populate('sectorSpecialization', 'name status')
            .select('-password')
            .then((recruiter) => __awaiter(void 0, void 0, void 0, function* () {
            var _a, _b, _c, _d, _e, _f, _g, _h;
            if (!recruiter) {
                res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Recruiter not found'
                });
                return;
            }
            // Get candidate count for this recruiter
            const candidateCount = yield JobApplication_1.default.countDocuments({
                recruiterId: recruiter._id,
                isActive: true
            });
            // Get application statistics
            const applicationStats = yield JobApplication_1.default.aggregate([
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
            }
            else if (user && typeof user === 'string') {
                // User is just an ID, try to populate it manually
                try {
                    const populatedUser = yield User_1.default.findById(user).select('firstName lastName email profileImage');
                    if (populatedUser) {
                        firstName = populatedUser.firstName;
                        lastName = populatedUser.lastName;
                        email = populatedUser.email;
                        profileImage = populatedUser.profileImage || '';
                    }
                }
                catch (error) {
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
                location: ((_a = recruiter.currentAddress) === null || _a === void 0 ? void 0 : _a.city) || ((_b = recruiter.permanentAddress) === null || _b === void 0 ? void 0 : _b.city) || 'N/A',
                // Professional
                company: ((_c = recruiter.lastOrganization) === null || _c === void 0 ? void 0 : _c.name) || 'N/A',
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
                sectorSpecialization: yield Promise.all(recruiter.sectorSpecialization ? recruiter.sectorSpecialization.filter((specId) => specId).map((specId) => __awaiter(void 0, void 0, void 0, function* () {
                    try {
                        const spec = yield SectorSpecialization_1.default.findById(specId).select('name status');
                        return {
                            _id: specId,
                            name: spec ? spec.name : 'Unknown',
                            status: spec ? spec.status : 'inactive'
                        };
                    }
                    catch (error) {
                        return {
                            _id: specId,
                            name: 'Unknown',
                            status: 'inactive'
                        };
                    }
                })) : []),
                otherSectorSpecification: recruiter.otherSectorSpecification || '',
                // Documents
                resume: recruiter.resume || '',
                relievingLetter: recruiter.relievingLetter || '',
                kycDetails: recruiter.kycDetails || null,
                // Documents Array (for easy frontend access)
                documents: {
                    resume: recruiter.resume || '',
                    panCard: ((_e = (_d = recruiter.kycDetails) === null || _d === void 0 ? void 0 : _d.panDetails) === null || _e === void 0 ? void 0 : _e.image) || '',
                    aadharCard: ((_g = (_f = recruiter.kycDetails) === null || _f === void 0 ? void 0 : _f.aadharDetails) === null || _g === void 0 ? void 0 : _g.image) || '',
                    cancelledCheque: ((_h = recruiter.kycDetails) === null || _h === void 0 ? void 0 : _h.cancelChequeOrPassbookImage) || '',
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
                references: recruiter.references ? recruiter.references.map((ref) => ({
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
            res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
                status: true,
                message: 'Recruiter details retrieved successfully',
                data: {
                    recruiter: formattedRecruiter
                }
            });
        }))
            .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
    }
    catch (error) {
        res.status(ResponseCode_1.ResponseCode.SERVER_ERROR).json({
            status: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};
// Get recruiter statistics
const getRecruiterStats = (req, res) => {
    try {
        Promise.all([
            Recruiter_1.default.countDocuments(),
            Recruiter_1.default.countDocuments({ isActive: true }),
            Recruiter_1.default.countDocuments({ isVerified: true }),
            Recruiter_1.default.aggregate([
                {
                    $group: {
                        _id: '$experience',
                        count: { $sum: 1 }
                    }
                },
                { $sort: { count: -1 } },
                { $limit: 10 }
            ]),
            Recruiter_1.default.aggregate([
                {
                    $group: {
                        _id: '$company',
                        count: { $sum: 1 }
                    }
                },
                { $sort: { count: -1 } },
                { $limit: 10 }
            ]),
            Recruiter_1.default.aggregate([
                {
                    $group: {
                        _id: '$location',
                        count: { $sum: 1 }
                    }
                },
                { $sort: { count: -1 } },
                { $limit: 10 }
            ]),
            Recruiter_1.default.aggregate([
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
            res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
                status: true,
                message: 'Recruiter statistics retrieved successfully',
                data: {
                    statistics: {
                        total,
                        active,
                        inactive: total - active,
                        verified,
                        unverified: total - verified,
                        byExperience: experiences.map((item) => ({
                            experience: item._id,
                            count: item.count
                        })),
                        byCompany: companies.map((item) => ({
                            company: item._id,
                            count: item.count
                        })),
                        byLocation: locations.map((item) => ({
                            location: item._id,
                            count: item.count
                        })),
                        bySpecialization: specializations.map((item) => ({
                            specialization: item._id,
                            count: item.count
                        }))
                    }
                }
            });
        })
            .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
    }
    catch (error) {
        res.status(ResponseCode_1.ResponseCode.SERVER_ERROR).json({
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
exports.default = RecruiterListManagementController;

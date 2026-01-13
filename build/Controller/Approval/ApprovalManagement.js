"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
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
const Approval_1 = __importStar(require("../../Model/Approval"));
// Import models for fetching applicant data
const Corporate_1 = __importDefault(require("../../Model/Corporate"));
const Recruiter_1 = __importDefault(require("../../Model/Recruiter"));
const Trainer_1 = __importDefault(require("../../Model/Trainer"));
const JobSeeker_1 = __importDefault(require("../../Model/JobSeeker"));
const Job_1 = __importDefault(require("../../Model/Job"));
const Training_1 = __importDefault(require("../../Model/Training"));
const SectorSpecialization_1 = __importDefault(require("../../Model/SectorSpecialization"));
const Dropdown_1 = __importDefault(require("../../Model/Dropdown"));
// Helper function to fetch applicant data from appropriate model
const fetchApplicantData = (applicantId, applicantType) => __awaiter(void 0, void 0, void 0, function* () {
    const objectId = new mongoose_1.default.Types.ObjectId(applicantId);
    const normalizedType = (applicantType || '').toLowerCase();
    switch (normalizedType) {
        case 'corporate':
            return yield Corporate_1.default.findById(objectId).lean();
        case 'recruiter':
            return yield Recruiter_1.default.findById(objectId)
                .populate('user', 'firstName lastName email profileImage')
                .lean();
        case 'trainer':
            return yield Trainer_1.default.findById(objectId).lean();
        case 'jobseeker':
            return yield JobSeeker_1.default.findById(objectId).lean();
        case 'job':
            return yield Job_1.default.findById(objectId)
                .populate('postedBy', 'basicInformation spocInformation')
                .lean();
        case 'training': {
            const training = yield Training_1.default.findById(objectId)
                .populate('postedBy', 'basicInformation spocInformation');
            return training ? training.toObject() : null;
        }
        default:
            throw new Error(`Unknown applicant type: ${applicantType}`);
    }
});
const buildApplicantDetails = (latestData, applicantType) => {
    var _a, _b;
    if (!latestData) {
        return null;
    }
    const normalizedType = (applicantType || '').toLowerCase();
    switch (normalizedType) {
        case 'recruiter': {
            const user = latestData.user;
            const firstName = (user === null || user === void 0 ? void 0 : user.firstName) || latestData.firstName || '';
            const lastName = (user === null || user === void 0 ? void 0 : user.lastName) || latestData.lastName || '';
            const fullName = `${firstName} ${lastName}`.trim() || latestData.name || 'N/A';
            return {
                name: fullName,
                firstName: firstName || fullName,
                lastName: lastName || '',
                email: (user === null || user === void 0 ? void 0 : user.email) || latestData.email || 'N/A',
                profileImage: (user === null || user === void 0 ? void 0 : user.profileImage) || latestData.profileImage || 'N/A',
                company: ((_a = latestData.lastOrganization) === null || _a === void 0 ? void 0 : _a.name) || 'N/A'
            };
        }
        case 'trainer':
            return {
                name: latestData.name || 'N/A',
                firstName: latestData.name || 'N/A',
                lastName: '',
                email: latestData.email || 'N/A',
                profileImage: latestData.profileImage || 'N/A',
                company: ((_b = latestData.WorkingDetails) === null || _b === void 0 ? void 0 : _b.companyName) || 'N/A',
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
const formatApprovalResponse = (approval) => {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m;
    const baseResponse = {
        _id: approval._id.toString(),
        type: approval.type,
        status: approval.status,
        applicantId: approval.applicantId.toString(),
        applicantType: approval.applicantType,
        data: approval.data,
        originalData: approval.originalData,
        submittedAt: approval.submittedAt.toISOString(),
        reviewedAt: (_a = approval.reviewedAt) === null || _a === void 0 ? void 0 : _a.toISOString(),
        reviewedBy: (_b = approval.reviewedBy) === null || _b === void 0 ? void 0 : _b.toString(),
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
            }
            else {
                baseResponse.applicantDetails = approval.applicantDetails;
            }
        }
        else {
            baseResponse.applicantDetails = approval.applicantDetails;
        }
    }
    else if ((approval.applicantType === 'trainer' || approval.type === 'trainer') && approval.applicantDetails) {
        // Check if expertiseAreas contains only IDs (strings) and populate them
        if (approval.applicantDetails.expertiseAreas && approval.applicantDetails.expertiseAreas.length > 0) {
            const firstArea = approval.applicantDetails.expertiseAreas[0];
            // If it's a string (ID), we need to populate it
            if (typeof firstArea === 'string') {
                // This will be handled in the main function with Promise.all
                baseResponse.applicantDetails = approval.applicantDetails;
                baseResponse._needsSkillPopulation = true;
            }
            else {
                baseResponse.applicantDetails = approval.applicantDetails;
            }
        }
        else {
            baseResponse.applicantDetails = approval.applicantDetails;
        }
    }
    else if ((approval.applicantType === 'recruiter' || approval.type === 'recruiter') && approval.applicantId) {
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
            company: ((_c = applicant.lastOrganization) === null || _c === void 0 ? void 0 : _c.name) || 'N/A'
        };
    }
    else if ((approval.applicantType === 'trainer' || approval.type === 'trainer') && approval.applicantId) {
        // Fallback for trainer non-aggregation results
        const applicant = approval.applicantId;
        baseResponse.applicantDetails = {
            name: applicant.name || 'N/A',
            firstName: applicant.name || 'N/A',
            lastName: '',
            email: applicant.email || 'N/A',
            profileImage: applicant.profileImage || 'N/A',
            company: ((_d = applicant.WorkingDetails) === null || _d === void 0 ? void 0 : _d.companyName) || 'N/A',
            expertiseAreas: applicant.expertiseAreas || []
        };
    }
    else if ((approval.applicantType === 'corporate' || approval.type === 'corporate') && approval.data) {
        // Handle corporate approvals
        const corporateData = approval.data;
        baseResponse.applicantDetails = {
            name: ((_e = corporateData.basicInformation) === null || _e === void 0 ? void 0 : _e.companyName) || 'N/A',
            firstName: ((_f = corporateData.basicInformation) === null || _f === void 0 ? void 0 : _f.companyName) || 'N/A',
            lastName: '',
            email: ((_g = corporateData.basicInformation) === null || _g === void 0 ? void 0 : _g.companyEmail) || 'N/A',
            profileImage: ((_h = corporateData.basicInformation) === null || _h === void 0 ? void 0 : _h.companyLogo) || 'N/A',
            companyName: ((_j = corporateData.basicInformation) === null || _j === void 0 ? void 0 : _j.companyName) || 'N/A',
            companyType: ((_k = corporateData.basicInformation) === null || _k === void 0 ? void 0 : _k.companyType) || 'N/A',
            spocName: ((_l = corporateData.spocInformation) === null || _l === void 0 ? void 0 : _l.fullName) || 'N/A',
            spocEmail: ((_m = corporateData.spocInformation) === null || _m === void 0 ? void 0 : _m.email) || 'N/A'
        };
    }
    return baseResponse;
};
// Create new approval (when someone submits for approval)
const createApproval = (req, res) => {
    (0, ErrorHandler_1.InputValidator)(req.body, {
        type: 'required|string|in:corporate,recruiter,trainer,jobseeker,job,training',
        applicantId: 'required|string',
        applicantType: 'required|string'
    })
        .then(() => {
        // Check if approval already exists for this applicant
        Approval_1.default.findOne({
            applicantId: new mongoose_1.default.Types.ObjectId(req.body.applicantId),
            applicantType: req.body.applicantType,
            type: req.body.type,
            status: Approval_1.ApprovalStatus.PENDING,
            isActive: true
        })
            .then((existingApproval) => {
            if (existingApproval) {
                res.status(ResponseCode_1.ResponseCode.DUPLICATE_KEY_ERROR).json({
                    status: false,
                    message: 'Approval request already exists for this applicant'
                });
                return;
            }
            // Fetch applicant data from the appropriate model based on applicantType
            fetchApplicantData(req.body.applicantId.toString(), req.body.applicantType)
                .then((applicantData) => {
                if (!applicantData) {
                    res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                        status: false,
                        message: `${req.body.applicantType} not found`
                    });
                    return;
                }
                // Create new approval with fetched data
                const approvalData = {
                    type: req.body.type,
                    applicantId: new mongoose_1.default.Types.ObjectId(req.body.applicantId),
                    applicantType: req.body.applicantType,
                    data: applicantData,
                    status: Approval_1.ApprovalStatus.PENDING,
                    version: 1
                };
                const approval = new Approval_1.default(approvalData);
                approval.save()
                    .then((savedApproval) => {
                    const response = {
                        status: true,
                        message: 'Approval request submitted successfully',
                        data: {
                            approval: formatApprovalResponse(savedApproval),
                            message: `Approval request for ${req.body.applicantType} has been submitted and is pending review`
                        }
                    };
                    res.status(ResponseCode_1.ResponseCode.SUCCESS).json(response);
                })
                    .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
            })
                .catch((error) => {
                res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: `Error fetching ${req.body.applicantType} data: ${error.message}`
                });
            });
        })
            .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
    })
        .catch((error) => {
        res.status(ResponseCode_1.ResponseCode.VALIDATION_ERROR).json({
            status: false,
            message: error
        });
    });
};
// Get all approvals with filtering and pagination
const getAllApprovals = (req, res) => {
    const page = parseInt(String(req.query.page || '1')) || 1;
    const limit = parseInt(String(req.query.limit || '10')) || 10;
    const skip = (page - 1) * limit;
    // Build filter query
    const filter = { isActive: true };
    if (req.query.type)
        filter.type = req.query.type;
    if (req.query.status)
        filter.status = req.query.status;
    if (req.query.applicantType)
        filter.applicantType = req.query.applicantType;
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
    const sort = {};
    sort[sortBy] = sortOrder;
    // Use aggregation for recruiter and trainer types to get user details
    let queryPromise;
    if (req.query.type === 'recruiter' || req.query.applicantType === 'recruiter') {
        const aggregationPipeline = [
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
            Approval_1.default.aggregate(aggregationPipeline),
            Approval_1.default.countDocuments(filter)
        ]);
    }
    else if (req.query.type === 'trainer' || req.query.applicantType === 'trainer') {
        // Use simple approach - get approvals and manually populate trainer data
        queryPromise = Promise.all([
            Approval_1.default.find(filter)
                .sort(sort)
                .skip(skip)
                .limit(limit)
                .populate('reviewedBy', 'firstName lastName email adminType'),
            Approval_1.default.countDocuments(filter)
        ]);
    }
    else if (req.query.type === 'job' || req.query.applicantType === 'job') {
        queryPromise = Promise.all([
            Approval_1.default.find(filter)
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
            Approval_1.default.countDocuments(filter)
        ]);
    }
    else {
        queryPromise = Promise.all([
            Approval_1.default.find(filter)
                .sort(sort)
                .skip(skip)
                .limit(limit)
                .populate('reviewedBy', 'firstName lastName email adminType')
                .populate({
                path: 'applicantId',
                select: 'firstName lastName email profileImage company title'
            }),
            Approval_1.default.countDocuments(filter)
        ]);
    }
    queryPromise
        .then((_a) => __awaiter(void 0, [_a], void 0, function* ([approvals, totalApprovals]) {
        const totalPages = Math.ceil(totalApprovals / limit);
        // Format approvals and populate skills for trainers if needed
        const formattedApprovals = yield Promise.all(approvals.map((approval) => __awaiter(void 0, void 0, void 0, function* () {
            var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s, _t, _u, _v, _w, _x, _y, _z, _0, _1, _2, _3, _4, _5, _6, _7, _8;
            const formatted = formatApprovalResponse(approval);
            const applicantType = (approval.applicantType || approval.type || '').toString();
            const rawApplicantId = ((_a = approval.applicantId) === null || _a === void 0 ? void 0 : _a._id)
                ? approval.applicantId._id
                : approval.applicantId;
            const applicantId = rawApplicantId
                ? typeof rawApplicantId === 'string'
                    ? rawApplicantId
                    : rawApplicantId.toString()
                : null;
            if (applicantId && applicantType) {
                try {
                    const latestApplicantData = yield fetchApplicantData(applicantId, applicantType);
                    if (latestApplicantData) {
                        formatted.data = latestApplicantData;
                        const latestApplicantDetails = buildApplicantDetails(latestApplicantData, applicantType);
                        if (latestApplicantDetails) {
                            formatted.applicantDetails = Object.assign(Object.assign({}, (formatted.applicantDetails || {})), latestApplicantDetails);
                        }
                        // Merge any applicant details provided by aggregation (e.g., recruiter pipeline)
                        if (approval.applicantDetails) {
                            formatted.applicantDetails = Object.assign(Object.assign({}, (formatted.applicantDetails || {})), approval.applicantDetails);
                        }
                    }
                }
                catch (error) {
                    console.error('Error fetching latest applicant data:', error);
                }
            }
            const normalizedApplicantType = applicantType.toLowerCase();
            if (normalizedApplicantType === 'trainer' && formatted.data) {
                try {
                    // Populate expertise areas if they exist
                    if (formatted.data.expertiseAreas && formatted.data.expertiseAreas.length > 0) {
                        const populatedExpertiseAreas = yield Promise.all(formatted.data.expertiseAreas.map((skillId) => __awaiter(void 0, void 0, void 0, function* () {
                            try {
                                const expertiseDropdown = yield Dropdown_1.default.findOne({
                                    dropdownId: 'expertise-area',
                                    isActive: true
                                });
                                if (expertiseDropdown) {
                                    const expertiseValue = expertiseDropdown.values.find((v) => v._id && v._id.toString() === skillId.toString());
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
                            }
                            catch (error) {
                                return {
                                    _id: skillId.toString(),
                                    skillName: 'Unknown',
                                    isActive: false
                                };
                            }
                        })));
                        formatted.data.expertiseAreas = populatedExpertiseAreas;
                        formatted.applicantDetails = Object.assign(Object.assign({}, (formatted.applicantDetails || {})), { expertiseAreas: populatedExpertiseAreas });
                    }
                }
                catch (error) {
                    console.error('Error fetching trainer data:', error);
                }
            }
            // Handle corporate data population
            if (normalizedApplicantType === 'corporate' && formatted.data) {
                try {
                    const corporateData = formatted.data;
                    formatted.applicantDetails = {
                        name: ((_b = corporateData.basicInformation) === null || _b === void 0 ? void 0 : _b.companyName) || 'N/A',
                        firstName: ((_c = corporateData.basicInformation) === null || _c === void 0 ? void 0 : _c.companyName) || 'N/A',
                        lastName: '',
                        email: ((_d = corporateData.basicInformation) === null || _d === void 0 ? void 0 : _d.companyEmail) || 'N/A',
                        profileImage: ((_e = corporateData.basicInformation) === null || _e === void 0 ? void 0 : _e.companyLogo) || 'N/A',
                        companyName: ((_f = corporateData.basicInformation) === null || _f === void 0 ? void 0 : _f.companyName) || 'N/A',
                        companyType: ((_g = corporateData.basicInformation) === null || _g === void 0 ? void 0 : _g.companyType) || 'N/A',
                        spocName: ((_h = corporateData.spocInformation) === null || _h === void 0 ? void 0 : _h.fullName) || 'N/A',
                        spocEmail: ((_j = corporateData.spocInformation) === null || _j === void 0 ? void 0 : _j.email) || 'N/A'
                    };
                }
                catch (error) {
                    console.error('Error processing corporate data:', error);
                }
            }
            // Handle recruiter data population
            if (normalizedApplicantType === 'recruiter' && formatted.data) {
                try {
                    const recruiterData = formatted.data;
                    formatted.applicantDetails = Object.assign(Object.assign({}, (formatted.applicantDetails || {})), { name: ((_k = recruiterData.user) === null || _k === void 0 ? void 0 : _k.firstName) && ((_l = recruiterData.user) === null || _l === void 0 ? void 0 : _l.lastName)
                            ? `${recruiterData.user.firstName} ${recruiterData.user.lastName}`
                            : (((_m = formatted.applicantDetails) === null || _m === void 0 ? void 0 : _m.name) || 'N/A'), firstName: ((_o = recruiterData.user) === null || _o === void 0 ? void 0 : _o.firstName) || ((_p = formatted.applicantDetails) === null || _p === void 0 ? void 0 : _p.firstName) || 'N/A', lastName: ((_q = recruiterData.user) === null || _q === void 0 ? void 0 : _q.lastName) || ((_r = formatted.applicantDetails) === null || _r === void 0 ? void 0 : _r.lastName) || 'N/A', email: ((_s = recruiterData.user) === null || _s === void 0 ? void 0 : _s.email) || ((_t = formatted.applicantDetails) === null || _t === void 0 ? void 0 : _t.email) || 'N/A', profileImage: ((_u = recruiterData.user) === null || _u === void 0 ? void 0 : _u.profileImage) || ((_v = formatted.applicantDetails) === null || _v === void 0 ? void 0 : _v.profileImage) || 'N/A', company: ((_w = recruiterData.lastOrganization) === null || _w === void 0 ? void 0 : _w.name) || ((_x = formatted.applicantDetails) === null || _x === void 0 ? void 0 : _x.company) || 'N/A' });
                }
                catch (error) {
                    console.error('Error processing recruiter data:', error);
                }
            }
            if (normalizedApplicantType === 'jobseeker' && formatted.data) {
                formatted.applicantDetails = Object.assign(Object.assign({}, (formatted.applicantDetails || {})), { name: formatted.data.name || ((_y = formatted.applicantDetails) === null || _y === void 0 ? void 0 : _y.name) || 'N/A', firstName: formatted.data.name || ((_z = formatted.applicantDetails) === null || _z === void 0 ? void 0 : _z.firstName) || 'N/A', email: formatted.data.email || ((_0 = formatted.applicantDetails) === null || _0 === void 0 ? void 0 : _0.email) || 'N/A', profileImage: formatted.data.profilePicture || ((_1 = formatted.applicantDetails) === null || _1 === void 0 ? void 0 : _1.profileImage) || 'N/A' });
            }
            if (normalizedApplicantType === 'job' && formatted.data) {
                formatted.applicantDetails = Object.assign(Object.assign({}, (formatted.applicantDetails || {})), { name: formatted.data.jobTitle || ((_2 = formatted.applicantDetails) === null || _2 === void 0 ? void 0 : _2.name) || 'N/A', firstName: formatted.data.jobTitle || ((_3 = formatted.applicantDetails) === null || _3 === void 0 ? void 0 : _3.firstName) || 'N/A', company: formatted.data.companyName || ((_4 = formatted.applicantDetails) === null || _4 === void 0 ? void 0 : _4.company) || 'N/A' });
            }
            if (normalizedApplicantType === 'training' && formatted.data) {
                formatted.applicantDetails = Object.assign(Object.assign({}, (formatted.applicantDetails || {})), { name: formatted.data.title || ((_5 = formatted.applicantDetails) === null || _5 === void 0 ? void 0 : _5.name) || 'N/A', firstName: formatted.data.title || ((_6 = formatted.applicantDetails) === null || _6 === void 0 ? void 0 : _6.firstName) || 'N/A', provider: formatted.data.trainingProvider || ((_7 = formatted.applicantDetails) === null || _7 === void 0 ? void 0 : _7.provider) || 'N/A', email: formatted.data.contactEmail || ((_8 = formatted.applicantDetails) === null || _8 === void 0 ? void 0 : _8.email) || 'N/A' });
            }
            console.log('formatted ====>', formatted);
            // Handle recruiter sector specialization population
            if (formatted.data.sectorSpecialization) {
                console.log('formatted.data.sectorSpecialization ====>', formatted.data.sectorSpecialization);
                formatted.data.sectorSpecialization = yield Promise.all(formatted.data.sectorSpecialization ? formatted.data.sectorSpecialization.map((specId) => __awaiter(void 0, void 0, void 0, function* () {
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
                })) : []);
            }
            // Remove the temporary flags
            delete formatted._needsSkillPopulation;
            delete formatted._needsSectorPopulation;
            return formatted;
        })));
        const response = {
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
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json(response);
    }))
        .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
};
// Get single approval details
const getApprovalDetails = (req, res) => {
    const approvalId = req.params.id;
    Approval_1.default.findById(approvalId)
        .populate('reviewedBy', 'firstName lastName email adminType')
        .populate({
        path: 'applicantId',
        select: 'firstName lastName email companyName title status createdAt'
    })
        .then((approval) => {
        if (!approval) {
            res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Approval not found'
            });
            return;
        }
        const response = {
            status: true,
            message: 'Approval details retrieved successfully',
            data: Object.assign(Object.assign({}, formatApprovalResponse(approval)), { applicant: {
                    _id: approval.applicantId.toString(),
                    name: approval.data.firstName && approval.data.lastName
                        ? `${approval.data.firstName} ${approval.data.lastName}`
                        : approval.data.companyName || approval.data.title || 'Unknown',
                    email: approval.data.email || 'N/A',
                    type: approval.applicantType,
                    status: approval.data.status || 'pending',
                    createdAt: approval.submittedAt.toISOString()
                }, reviewer: approval.reviewedBy ? {
                    _id: approval.reviewedBy._id.toString(),
                    firstName: approval.reviewedBy.firstName,
                    lastName: approval.reviewedBy.lastName,
                    email: approval.reviewedBy.email,
                    adminType: approval.reviewedBy.adminType
                } : undefined })
        };
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json(response);
    })
        .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
};
// Update approval data (edit unapproved data)
const updateApproval = (req, res) => {
    const approvalId = req.params.id;
    const currentAdmin = req.User;
    (0, ErrorHandler_1.InputValidator)(req.body, {
        data: 'required|object',
        notes: 'string|maxLength:1000'
    })
        .then(() => {
        Approval_1.default.findById(approvalId)
            .then((approval) => {
            if (!approval) {
                res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Approval not found'
                });
                return;
            }
            if (approval.status !== Approval_1.ApprovalStatus.PENDING) {
                res.status(ResponseCode_1.ResponseCode.VALIDATION_ERROR).json({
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
                const response = {
                    status: true,
                    message: 'Approval data updated successfully',
                    data: {
                        approval: formatApprovalResponse(updatedApproval),
                        message: 'Approval data has been updated and is pending review again'
                    }
                };
                res.status(ResponseCode_1.ResponseCode.SUCCESS).json(response);
            })
                .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
        })
            .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
    })
        .catch((error) => {
        res.status(ResponseCode_1.ResponseCode.VALIDATION_ERROR).json({
            status: false,
            message: error
        });
    });
};
// Review approval (approve/reject)
const reviewApproval = (req, res) => {
    const approvalId = req.params.id;
    const currentAdmin = req.User;
    (0, ErrorHandler_1.InputValidator)(req.body, {
        status: 'required|string|in:approved,rejected,hold,blocked',
        reviewerNotes: 'string|maxLength:1000',
        rejectionReason: 'string|maxLength:1000',
        holdMessage: 'string|maxLength:1000'
    })
        .then(() => {
        Approval_1.default.findById(approvalId)
            .then((approval) => {
            if (!approval) {
                res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Approval not found'
                });
                return;
            }
            if (approval.status === Approval_1.ApprovalStatus.BLOCKED) {
                res.status(ResponseCode_1.ResponseCode.VALIDATION_ERROR).json({
                    status: false,
                    message: 'Cannot change status of a blocked entity. Please create a new approval if changes are needed.'
                });
                return;
            }
            const requestedStatus = req.body.status;
            const isBlocking = requestedStatus === Approval_1.ApprovalStatus.BLOCKED;
            if (isBlocking && approval.status !== Approval_1.ApprovalStatus.APPROVED) {
                res.status(ResponseCode_1.ResponseCode.VALIDATION_ERROR).json({
                    status: false,
                    message: 'Only approved approvals can be blocked.'
                });
                return;
            }
            // Allow re-reviewing from rejected or hold status
            // Only prevent re-reviewing if already approved (except when blocking)
            if (!isBlocking && approval.status === Approval_1.ApprovalStatus.APPROVED) {
                res.status(ResponseCode_1.ResponseCode.VALIDATION_ERROR).json({
                    status: false,
                    message: 'Cannot change status of already approved entity. Please create a new approval if changes are needed.'
                });
                return;
            }
            // Update approval status
            const notes = req.body.status === 'hold' && req.body.holdMessage
                ? req.body.holdMessage
                : req.body.reviewerNotes;
            approval.updateStatus(requestedStatus, new mongoose_1.default.Types.ObjectId(currentAdmin._id), notes, req.body.rejectionReason);
            approval.save()
                .then((reviewedApproval) => __awaiter(void 0, void 0, void 0, function* () {
                let action = req.body.status;
                let message = `Approval ${action} successfully`;
                if (req.body.status === 'hold' && req.body.holdMessage) {
                    message = `Approval put on hold with message: "${req.body.holdMessage}"`;
                }
                else if (req.body.reviewerNotes) {
                    message += ' with notes';
                }
                // Update the actual entity status based on approval type
                if (req.body.status === 'approved') {
                    try {
                        if (approval.type === 'training') {
                            yield Training_1.default.findByIdAndUpdate(approval.applicantId, { $set: { status: 'active' } });
                        }
                        else if (approval.type === 'job') {
                            yield Job_1.default.findByIdAndUpdate(approval.applicantId, { $set: { status: 'active' } });
                        }
                        else if (approval.type === 'jobseeker') {
                            yield JobSeeker_1.default.findByIdAndUpdate(approval.applicantId, { $set: { status: 'active', isVerified: true } });
                        }
                        else if (approval.type === 'recruiter') {
                            yield Recruiter_1.default.findByIdAndUpdate(approval.applicantId, { $set: { status: 'active', isVerified: true } });
                        }
                        else if (approval.type === 'trainer') {
                            yield Trainer_1.default.findByIdAndUpdate(approval.applicantId, { $set: { status: 'active', isVerified: true } });
                        }
                        else if (approval.type === 'corporate') {
                            yield Corporate_1.default.findByIdAndUpdate(approval.applicantId, { $set: { status: 'active', isVerified: true } });
                        }
                    }
                    catch (updateError) {
                        console.error('Error updating entity status:', updateError);
                    }
                }
                else if (req.body.status === 'rejected') {
                    // ✅ Handle rejection - set status to inactive
                    try {
                        if (approval.type === 'training') {
                            yield Training_1.default.findByIdAndUpdate(approval.applicantId, { $set: { status: 'inactive' } });
                        }
                        else if (approval.type === 'job') {
                            yield Job_1.default.findByIdAndUpdate(approval.applicantId, { $set: { status: 'inactive' } });
                        }
                        else if (approval.type === 'jobseeker') {
                            yield JobSeeker_1.default.findByIdAndUpdate(approval.applicantId, { $set: { status: 'inactive', isVerified: false } });
                        }
                        else if (approval.type === 'recruiter') {
                            yield Recruiter_1.default.findByIdAndUpdate(approval.applicantId, { $set: { status: 'inactive', isVerified: false } });
                        }
                        else if (approval.type === 'trainer') {
                            yield Trainer_1.default.findByIdAndUpdate(approval.applicantId, { $set: { status: 'inactive', isVerified: false } });
                        }
                        else if (approval.type === 'corporate') {
                            yield Corporate_1.default.findByIdAndUpdate(approval.applicantId, { $set: { status: 'inactive', isVerified: false } });
                        }
                    }
                    catch (updateError) {
                        console.error('Error updating entity status on rejection:', updateError);
                    }
                }
                else if (req.body.status === 'blocked') {
                    try {
                        if (approval.type === 'training') {
                            yield Training_1.default.findByIdAndUpdate(approval.applicantId, { $set: { status: 'blocked' } });
                        }
                        else if (approval.type === 'job') {
                            yield Job_1.default.findByIdAndUpdate(approval.applicantId, { $set: { status: 'blocked' } });
                        }
                        else if (approval.type === 'jobseeker') {
                            yield JobSeeker_1.default.findByIdAndUpdate(approval.applicantId, { $set: { status: 'blocked', isVerified: false } });
                        }
                        else if (approval.type === 'recruiter') {
                            yield Recruiter_1.default.findByIdAndUpdate(approval.applicantId, { $set: { status: 'blocked', isVerified: false } });
                        }
                        else if (approval.type === 'trainer') {
                            yield Trainer_1.default.findByIdAndUpdate(approval.applicantId, { $set: { status: 'blocked', isVerified: false } });
                        }
                        else if (approval.type === 'corporate') {
                            yield Corporate_1.default.findByIdAndUpdate(approval.applicantId, { $set: { status: 'blocked', isVerified: false } });
                        }
                    }
                    catch (updateError) {
                        console.error('Error blocking entity status:', updateError);
                    }
                }
                else if (req.body.status === 'hold') {
                    // ✅ Handle hold - keep status as pending but mark as on hold
                    try {
                        // For hold, we keep the entity in pending state
                        // The hold status is tracked in the approval document itself
                        // Optionally, you can add a holdReason or holdMessage field to entities
                        // For now, entities remain in 'pending' state when on hold
                        // No status update needed - they stay pending until approved/rejected
                        console.log(`Approval for ${approval.type} put on hold. Entity remains in pending state.`);
                    }
                    catch (updateError) {
                        console.error('Error handling hold status:', updateError);
                    }
                }
                const response = {
                    status: true,
                    message: message,
                    data: {
                        approval: formatApprovalResponse(reviewedApproval),
                        message: `Approval has been ${action}${req.body.reviewerNotes ? ' with notes' : ''}`,
                        action
                    }
                };
                res.status(ResponseCode_1.ResponseCode.SUCCESS).json(response);
            }))
                .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
        })
            .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
    })
        .catch((error) => {
        res.status(ResponseCode_1.ResponseCode.VALIDATION_ERROR).json({
            status: false,
            message: error
        });
    });
};
// Bulk review approvals
const bulkReviewApprovals = (req, res) => {
    const currentAdmin = req.User;
    (0, ErrorHandler_1.InputValidator)(req.body, {
        approvalIds: 'required|array',
        status: 'required|string|in:approved,rejected,hold',
        reviewerNotes: 'string|maxLength:1000',
        rejectionReason: 'string|maxLength:1000',
        holdMessage: 'string|maxLength:1000'
    })
        .then(() => {
        const { approvalIds, status, reviewerNotes, rejectionReason, holdMessage } = req.body;
        const results = [];
        let successful = 0;
        let failed = 0;
        const processApproval = (approvalId) => __awaiter(void 0, void 0, void 0, function* () {
            try {
                const approval = yield Approval_1.default.findById(approvalId);
                if (!approval) {
                    results.push({
                        approvalId,
                        success: false,
                        message: 'Approval not found'
                    });
                    failed++;
                    return;
                }
                if (approval.status !== Approval_1.ApprovalStatus.PENDING) {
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
                approval.updateStatus(status, new mongoose_1.default.Types.ObjectId(currentAdmin._id), notes, rejectionReason);
                yield approval.save();
                // Update the actual entity status if approved
                if (status === 'approved') {
                    try {
                        if (approval.type === 'training') {
                            yield Training_1.default.findByIdAndUpdate(approval.applicantId, { $set: { status: 'active' } });
                        }
                        else if (approval.type === 'job') {
                            yield Job_1.default.findByIdAndUpdate(approval.applicantId, { $set: { status: 'active' } });
                        }
                    }
                    catch (updateError) {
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
            }
            catch (error) {
                results.push({
                    approvalId,
                    success: false,
                    message: 'Error processing approval'
                });
                failed++;
            }
        });
        // Process all approvals
        Promise.all(approvalIds.map((id) => processApproval(id.toString())))
            .then(() => {
            const response = {
                status: true,
                message: `Bulk review completed: ${successful} successful, ${failed} failed`,
                data: {
                    successful,
                    failed,
                    results,
                    message: `Processed ${approvalIds.length} approvals`
                }
            };
            res.status(ResponseCode_1.ResponseCode.SUCCESS).json(response);
        })
            .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
    })
        .catch((error) => {
        res.status(ResponseCode_1.ResponseCode.VALIDATION_ERROR).json({
            status: false,
            message: error
        });
    });
};
// Get approval statistics
const getApprovalStats = (req, res) => {
    const filter = { isActive: true };
    if (req.query.type)
        filter.type = req.query.type;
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
        Approval_1.default.countDocuments(filter),
        Approval_1.default.countDocuments(Object.assign(Object.assign({}, filter), { status: Approval_1.ApprovalStatus.PENDING })),
        Approval_1.default.countDocuments(Object.assign(Object.assign({}, filter), { status: Approval_1.ApprovalStatus.APPROVED })),
        Approval_1.default.countDocuments(Object.assign(Object.assign({}, filter), { status: Approval_1.ApprovalStatus.REJECTED })),
        Approval_1.default.countDocuments(Object.assign(Object.assign({}, filter), { status: Approval_1.ApprovalStatus.HOLD })),
        Approval_1.default.countDocuments(Object.assign(Object.assign({}, filter), { status: Approval_1.ApprovalStatus.BLOCKED })),
        Approval_1.default.aggregate([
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
        Approval_1.default.find(filter)
            .sort({ submittedAt: -1 })
            .limit(10)
            .populate('reviewedBy', 'firstName lastName email'),
        Approval_1.default.aggregate([
            { $match: filter },
            {
                $group: {
                    _id: {
                        year: { $year: '$submittedAt' },
                        week: { $week: '$submittedAt' }
                    },
                    pending: {
                        $sum: { $cond: [{ $eq: ['$status', Approval_1.ApprovalStatus.PENDING] }, 1, 0] }
                    },
                    approved: {
                        $sum: { $cond: [{ $eq: ['$status', Approval_1.ApprovalStatus.APPROVED] }, 1, 0] }
                    },
                    rejected: {
                        $sum: { $cond: [{ $eq: ['$status', Approval_1.ApprovalStatus.REJECTED] }, 1, 0] }
                    },
                    hold: {
                        $sum: { $cond: [{ $eq: ['$status', Approval_1.ApprovalStatus.HOLD] }, 1, 0] }
                    },
                    blocked: {
                        $sum: { $cond: [{ $eq: ['$status', Approval_1.ApprovalStatus.BLOCKED] }, 1, 0] }
                    }
                }
            },
            { $sort: { '_id.year': -1, '_id.week': -1 } },
            { $limit: 12 }
        ]),
        Approval_1.default.aggregate([
            { $match: filter },
            {
                $group: {
                    _id: {
                        year: { $year: '$submittedAt' },
                        month: { $month: '$submittedAt' }
                    },
                    pending: {
                        $sum: { $cond: [{ $eq: ['$status', Approval_1.ApprovalStatus.PENDING] }, 1, 0] }
                    },
                    approved: {
                        $sum: { $cond: [{ $eq: ['$status', Approval_1.ApprovalStatus.APPROVED] }, 1, 0] }
                    },
                    rejected: {
                        $sum: { $cond: [{ $eq: ['$status', Approval_1.ApprovalStatus.REJECTED] }, 1, 0] }
                    },
                    hold: {
                        $sum: { $cond: [{ $eq: ['$status', Approval_1.ApprovalStatus.HOLD] }, 1, 0] }
                    },
                    blocked: {
                        $sum: { $cond: [{ $eq: ['$status', Approval_1.ApprovalStatus.BLOCKED] }, 1, 0] }
                    }
                }
            },
            { $sort: { '_id.year': -1, '_id.month': -1 } },
            { $limit: 12 }
        ])
    ])
        .then(([totalApprovals, pendingApprovals, approvedApprovals, rejectedApprovals, holdApprovals, blockedApprovals, typeDistribution, recentActivity, weeklyStats, monthlyStats]) => {
        const response = {
            status: true,
            message: 'Approval statistics retrieved successfully',
            data: {
                totalApprovals,
                pendingApprovals,
                approvedApprovals,
                rejectedApprovals,
                holdApprovals,
                blockedApprovals,
                typeDistribution: typeDistribution.map((item) => {
                    var _a, _b, _c, _d, _e;
                    return ({
                        type: item._id,
                        pending: ((_a = item.statuses.find((s) => s.status === Approval_1.ApprovalStatus.PENDING)) === null || _a === void 0 ? void 0 : _a.count) || 0,
                        approved: ((_b = item.statuses.find((s) => s.status === Approval_1.ApprovalStatus.APPROVED)) === null || _b === void 0 ? void 0 : _b.count) || 0,
                        rejected: ((_c = item.statuses.find((s) => s.status === Approval_1.ApprovalStatus.REJECTED)) === null || _c === void 0 ? void 0 : _c.count) || 0,
                        hold: ((_d = item.statuses.find((s) => s.status === Approval_1.ApprovalStatus.HOLD)) === null || _d === void 0 ? void 0 : _d.count) || 0,
                        blocked: ((_e = item.statuses.find((s) => s.status === Approval_1.ApprovalStatus.BLOCKED)) === null || _e === void 0 ? void 0 : _e.count) || 0,
                        total: item.total
                    });
                }),
                recentActivity: recentActivity.map(approval => formatApprovalResponse(approval)),
                weeklyStats: weeklyStats.map((item) => ({
                    week: `Week ${item._id.week}, ${item._id.year}`,
                    pending: item.pending,
                    approved: item.approved,
                    rejected: item.rejected,
                    hold: item.hold,
                    blocked: item.blocked
                })),
                monthlyStats: monthlyStats.map((item) => ({
                    month: `${item._id.year}-${String(item._id.month).padStart(2, '0')}`,
                    pending: item.pending,
                    approved: item.approved,
                    rejected: item.rejected,
                    hold: item.hold,
                    blocked: item.blocked
                }))
            }
        };
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json(response);
    })
        .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
};
// Get approval dashboard
const getApprovalDashboard = (req, res) => {
    Promise.all([
        // Get basic stats
        Approval_1.default.countDocuments({ isActive: true }),
        Approval_1.default.countDocuments({ isActive: true, status: Approval_1.ApprovalStatus.PENDING }),
        Approval_1.default.countDocuments({ isActive: true, status: Approval_1.ApprovalStatus.APPROVED }),
        Approval_1.default.countDocuments({ isActive: true, status: Approval_1.ApprovalStatus.REJECTED }),
        Approval_1.default.countDocuments({ isActive: true, status: Approval_1.ApprovalStatus.HOLD }),
        Approval_1.default.countDocuments({ isActive: true, status: Approval_1.ApprovalStatus.BLOCKED }),
        // Get recent approvals
        Approval_1.default.find({ isActive: true })
            .sort({ submittedAt: -1 })
            .limit(10)
            .populate('reviewedBy', 'firstName lastName email'),
        // Get pending by type
        Approval_1.default.aggregate([
            { $match: { isActive: true, status: Approval_1.ApprovalStatus.PENDING } },
            {
                $group: {
                    _id: '$type',
                    count: { $sum: 1 },
                    oldestSubmission: { $min: '$submittedAt' }
                }
            }
        ]),
        // Get reviewer activity
        Approval_1.default.aggregate([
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
                } },
            { $unwind: '$reviewer' },
            { $sort: { approvalsReviewed: -1 } },
            { $limit: 10 }
        ])
    ])
        .then(([totalApprovals, pendingApprovals, approvedApprovals, rejectedApprovals, holdApprovals, blockedApprovals, recentApprovals, pendingByType, reviewerActivity]) => {
        const response = {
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
                pendingByType: pendingByType.map((item) => ({
                    type: item._id,
                    count: item.count,
                    oldestSubmission: item.oldestSubmission.toISOString()
                })),
                reviewerActivity: reviewerActivity.map((item) => ({
                    reviewerId: item._id.toString(),
                    reviewerName: `${item.reviewer.firstName} ${item.reviewer.lastName}`,
                    approvalsReviewed: item.approvalsReviewed,
                    lastActivity: item.lastActivity.toISOString()
                }))
            }
        };
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json(response);
    })
        .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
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
exports.default = ApprovalManagementController;

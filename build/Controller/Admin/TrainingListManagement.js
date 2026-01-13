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
const Training_1 = __importDefault(require("../../Model/Training"));
const TrainingApplication_1 = __importDefault(require("../../Model/TrainingApplication"));
const ResponseCode_1 = require("../../Lib/Utils/ResponseCode");
const ErrorHandler_1 = require("../../Lib/Utils/ErrorHandler");
const Dropdown_1 = __importDefault(require("../../Model/Dropdown"));
const populateLanguagesFluent = (languagesFluent) => __awaiter(void 0, void 0, void 0, function* () {
    if (!languagesFluent || languagesFluent.length === 0) {
        return [];
    }
    try {
        const languageDropdown = yield Dropdown_1.default.findOne({
            dropdownId: 'languages',
            isActive: true
        });
        if (!languageDropdown) {
            return languagesFluent.map((id) => { var _a; return ((_a = id === null || id === void 0 ? void 0 : id.toString) === null || _a === void 0 ? void 0 : _a.call(id)) || String(id); });
        }
        return languagesFluent.map((id) => {
            var _a;
            const languageValue = languageDropdown.values.find((v) => { var _a; return (v === null || v === void 0 ? void 0 : v._id) && v._id.toString() === ((_a = id === null || id === void 0 ? void 0 : id.toString) === null || _a === void 0 ? void 0 : _a.call(id)); });
            return languageValue || ((_a = id === null || id === void 0 ? void 0 : id.toString) === null || _a === void 0 ? void 0 : _a.call(id)) || String(id);
        });
    }
    catch (error) {
        console.error('Error populating languages fluent:', error);
        return languagesFluent.map((id) => { var _a; return ((_a = id === null || id === void 0 ? void 0 : id.toString) === null || _a === void 0 ? void 0 : _a.call(id)) || String(id); });
    }
});
// Get all trainings with filters and pagination
const getAllTrainings = (req, res) => {
    try {
        const { page = 1, limit = 10, status, search, sortBy = 'createdAt', sortOrder = 'desc', trainingMode, minimumExperience, subjectMatterExpertise, travelRequired, studyMaterialsProvided, demoSessionBeforeConfirming } = req.query;
        // Build filter object
        const filter = {};
        // Handle status as either single value or array
        if (status) {
            if (Array.isArray(status)) {
                filter.status = { $in: status };
            }
            else {
                filter.status = status;
            }
        }
        if (trainingMode) {
            filter.trainingMode = trainingMode;
        }
        if (minimumExperience) {
            filter.minimumExperience = minimumExperience;
        }
        if (subjectMatterExpertise) {
            filter.subjectMatterExpertise = new RegExp(subjectMatterExpertise, 'i');
        }
        if (travelRequired !== undefined) {
            filter.travelRequired = travelRequired === 'true';
        }
        if (studyMaterialsProvided !== undefined) {
            filter.studyMaterialsProvided = studyMaterialsProvided === 'true';
        }
        if (demoSessionBeforeConfirming !== undefined) {
            filter.demoSessionBeforeConfirming = demoSessionBeforeConfirming === 'true';
        }
        // Build search filter
        if (search) {
            filter.$or = [
                { title: new RegExp(search, 'i') },
                { description: new RegExp(search, 'i') },
                { subjectMatterExpertise: new RegExp(search, 'i') },
                { qualificationsRequired: new RegExp(search, 'i') }
            ];
        }
        // Build sort object
        const sort = {};
        sort[sortBy] = sortOrder === 'asc' ? 1 : -1;
        // Calculate pagination
        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const skip = (pageNum - 1) * limitNum;
        // Execute query with population
        Training_1.default.find(filter)
            .populate('postedBy')
            .populate('skills', 'name category')
            .sort(sort)
            .skip(skip)
            .limit(limitNum)
            .then((trainings) => __awaiter(void 0, void 0, void 0, function* () {
            // Get total count for pagination
            const totalTrainings = yield Training_1.default.countDocuments(filter);
            const totalPages = Math.ceil(totalTrainings / limitNum);
            // Get statistics
            const stats = yield Training_1.default.aggregate([
                { $match: filter },
                {
                    $group: {
                        _id: null,
                        totalTrainings: { $sum: 1 },
                        activeTrainings: {
                            $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] }
                        },
                        inactiveTrainings: {
                            $sum: { $cond: [{ $eq: ['$status', 'inactive'] }, 1, 0] }
                        },
                        closedTrainings: {
                            $sum: { $cond: [{ $eq: ['$status', 'closed'] }, 1, 0] }
                        },
                        pendingTrainings: {
                            $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
                        },
                        travelRequiredTrainings: {
                            $sum: { $cond: ['$travelRequired', 1, 0] }
                        },
                        materialsProvidedTrainings: {
                            $sum: { $cond: ['$studyMaterialsProvided', 1, 0] }
                        },
                        demoSessionTrainings: {
                            $sum: { $cond: ['$demoSessionBeforeConfirming', 1, 0] }
                        }
                    }
                }
            ]);
            // Get application counts for all trainings
            const trainingIds = trainings.map((training) => training._id);
            const applicationCounts = yield TrainingApplication_1.default.aggregate([
                {
                    $match: {
                        trainingId: { $in: trainingIds },
                        isActive: true
                    }
                },
                {
                    $group: {
                        _id: '$trainingId',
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
                        },
                        hold: {
                            $sum: { $cond: [{ $eq: ['$status', 'hold'] }, 1, 0] }
                        }
                    }
                }
            ]);
            // Create a map for quick lookup
            const applicationCountMap = new Map();
            applicationCounts.forEach((count) => {
                applicationCountMap.set(count._id.toString(), count);
            });
            // Format trainings with complete corporate information and application counts
            const formattedTrainings = trainings.map((training) => {
                var _a, _b, _c, _d, _e, _f, _g, _h, _j;
                const corporate = training.postedBy;
                const appCounts = applicationCountMap.get(training._id.toString()) || {
                    totalApplications: 0,
                    pending: 0,
                    shortlisted: 0,
                    selected: 0,
                    rejected: 0,
                    hold: 0
                };
                return {
                    _id: training._id,
                    title: training.title,
                    description: training.description,
                    skills: training.skills,
                    trainingMode: training.trainingMode,
                    sessionFrequency: training.sessionFrequency,
                    totalDurationDays: training.totalDurationDays,
                    hoursPerDay: training.hoursPerDay,
                    minimumExperience: training.minimumExperience,
                    subjectMatterExpertise: training.subjectMatterExpertise,
                    qualificationsRequired: training.qualificationsRequired,
                    certificationUpload: training.certificationUpload,
                    sessionsExpected: training.sessionsExpected,
                    certificationUploadRequired: training.certificationUploadRequired,
                    travelRequired: training.travelRequired,
                    languagesFluent: training.languagesFluent,
                    participantsPerBatch: training.participantsPerBatch,
                    studyMaterialsProvided: training.studyMaterialsProvided,
                    demoSessionBeforeConfirming: training.demoSessionBeforeConfirming,
                    recommendationsFromPastClients: training.recommendationsFromPastClients,
                    budgetPerSession: training.budgetPerSession,
                    status: training.status,
                    createdAt: training.createdAt,
                    updatedAt: training.updatedAt,
                    // Corporate information (properly formatted)
                    postedBy: corporate ? {
                        _id: corporate._id,
                        companyName: ((_a = corporate.basicInformation) === null || _a === void 0 ? void 0 : _a.companyName) || 'N/A',
                        companyEmail: ((_b = corporate.basicInformation) === null || _b === void 0 ? void 0 : _b.companyEmail) || '',
                        companyLogo: ((_c = corporate.basicInformation) === null || _c === void 0 ? void 0 : _c.companyLogo) || '',
                        companyContactNumber: ((_d = corporate.basicInformation) === null || _d === void 0 ? void 0 : _d.companyContactNumber) || null,
                        companyType: ((_e = corporate.basicInformation) === null || _e === void 0 ? void 0 : _e.companyType) || '',
                        websiteURL: ((_f = corporate.basicInformation) === null || _f === void 0 ? void 0 : _f.websiteURL) || '',
                        spocName: ((_g = corporate.spocInformation) === null || _g === void 0 ? void 0 : _g.fullName) || 'N/A',
                        spocEmail: ((_h = corporate.spocInformation) === null || _h === void 0 ? void 0 : _h.email) || '',
                        spocContact: ((_j = corporate.spocInformation) === null || _j === void 0 ? void 0 : _j.contactNumber) || null,
                        city: corporate.city || '',
                        state: corporate.state || '',
                        industryType: corporate.industryType || '',
                        status: corporate.status || 'pending',
                        isVerified: corporate.isVerified || false
                    } : null,
                    // Application/Candidate statistics
                    applicationStats: {
                        total: appCounts.totalApplications,
                        pending: appCounts.pending,
                        shortlisted: appCounts.shortlisted,
                        selected: appCounts.selected,
                        rejected: appCounts.rejected,
                        hold: appCounts.hold
                    }
                };
            });
            res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
                status: true,
                message: 'Trainings retrieved successfully',
                data: {
                    trainings: formattedTrainings,
                    pagination: {
                        currentPage: pageNum,
                        totalPages,
                        totalTrainings,
                        limit: limitNum,
                        hasNextPage: pageNum < totalPages,
                        hasPrevPage: pageNum > 1
                    },
                    statistics: stats[0] || {
                        totalTrainings: 0,
                        activeTrainings: 0,
                        inactiveTrainings: 0,
                        closedTrainings: 0,
                        pendingTrainings: 0,
                        travelRequiredTrainings: 0,
                        materialsProvidedTrainings: 0,
                        demoSessionTrainings: 0
                    }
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
// Get training details by ID
const getTrainingDetails = (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose_1.default.Types.ObjectId.isValid(id)) {
            res.status(ResponseCode_1.ResponseCode.BAD_REQUEST).json({
                status: false,
                message: 'Invalid training ID'
            });
            return;
        }
        Training_1.default.findById(id)
            .populate('postedBy')
            .populate('skills', 'name category description')
            .then((training) => __awaiter(void 0, void 0, void 0, function* () {
            var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k;
            if (!training) {
                res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Training not found'
                });
                return;
            }
            // Get application counts for this training
            const applicationCounts = yield TrainingApplication_1.default.aggregate([
                {
                    $match: {
                        trainingId: new mongoose_1.default.Types.ObjectId(id),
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
                        },
                        hold: {
                            $sum: { $cond: [{ $eq: ['$status', 'hold'] }, 1, 0] }
                        }
                    }
                }
            ]);
            const appCounts = applicationCounts[0] || {
                totalApplications: 0,
                pending: 0,
                shortlisted: 0,
                selected: 0,
                rejected: 0,
                hold: 0
            };
            // Format training with complete corporate information
            const corporate = training.postedBy;
            const formattedTraining = {
                _id: training._id,
                title: training.title,
                description: training.description,
                skills: training.skills,
                trainingMode: training.trainingMode,
                sessionFrequency: training.sessionFrequency,
                totalDurationDays: training.totalDurationDays,
                hoursPerDay: training.hoursPerDay,
                minimumExperience: training.minimumExperience,
                subjectMatterExpertise: training.subjectMatterExpertise,
                qualificationsRequired: training.qualificationsRequired,
                certificationUpload: training.certificationUpload,
                sessionsExpected: training.sessionsExpected,
                certificationUploadRequired: training.certificationUploadRequired,
                travelRequired: training.travelRequired,
                languagesFluent: yield populateLanguagesFluent(training.languagesFluent),
                participantsPerBatch: training.participantsPerBatch,
                studyMaterialsProvided: training.studyMaterialsProvided,
                demoSessionBeforeConfirming: training.demoSessionBeforeConfirming,
                recommendationsFromPastClients: training.recommendationsFromPastClients,
                budgetPerSession: training.budgetPerSession,
                status: training.status,
                createdAt: training.createdAt,
                updatedAt: training.updatedAt,
                // Complete corporate information
                postedBy: corporate ? {
                    _id: corporate._id,
                    companyName: ((_a = corporate.basicInformation) === null || _a === void 0 ? void 0 : _a.companyName) || 'N/A',
                    companyDescription: ((_b = corporate.basicInformation) === null || _b === void 0 ? void 0 : _b.companyDescription) || 'NA',
                    companyEmail: ((_c = corporate.basicInformation) === null || _c === void 0 ? void 0 : _c.companyEmail) || '',
                    companyLogo: ((_d = corporate.basicInformation) === null || _d === void 0 ? void 0 : _d.companyLogo) || '',
                    companyContactNumber: ((_e = corporate.basicInformation) === null || _e === void 0 ? void 0 : _e.companyContactNumber) || null,
                    companyType: ((_f = corporate.basicInformation) === null || _f === void 0 ? void 0 : _f.companyType) || '',
                    websiteURL: ((_g = corporate.basicInformation) === null || _g === void 0 ? void 0 : _g.websiteURL) || '',
                    spocName: ((_h = corporate.spocInformation) === null || _h === void 0 ? void 0 : _h.fullName) || 'N/A',
                    spocEmail: ((_j = corporate.spocInformation) === null || _j === void 0 ? void 0 : _j.email) || '',
                    spocContact: ((_k = corporate.spocInformation) === null || _k === void 0 ? void 0 : _k.contactNumber) || null,
                    currentAddress: corporate.currentAddress || '',
                    city: corporate.city || '',
                    state: corporate.state || '',
                    pincode: corporate.pincode || '',
                    industryType: corporate.industryType || '',
                    status: corporate.status || 'pending',
                    isVerified: corporate.isVerified || false,
                    signupProgress: corporate.signupProgress || 0
                } : null,
                // Application/Candidate statistics
                applicationStats: {
                    total: appCounts.totalApplications,
                    pending: appCounts.pending,
                    shortlisted: appCounts.shortlisted,
                    selected: appCounts.selected,
                    rejected: appCounts.rejected,
                    hold: appCounts.hold
                }
            };
            res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
                status: true,
                message: 'Training details retrieved successfully',
                data: {
                    training: formattedTraining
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
// Get trainings by corporate
const getTrainingsByCorporate = (req, res) => {
    try {
        const { corporateId } = req.params;
        const { page = 1, limit = 10, status, search, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;
        if (!mongoose_1.default.Types.ObjectId.isValid(corporateId)) {
            res.status(ResponseCode_1.ResponseCode.BAD_REQUEST).json({
                status: false,
                message: 'Invalid corporate ID'
            });
            return;
        }
        // Build filter object
        const filter = {
            postedBy: corporateId
        };
        if (status) {
            filter.status = status;
        }
        if (search) {
            filter.$or = [
                { title: new RegExp(search, 'i') },
                { description: new RegExp(search, 'i') },
                { subjectMatterExpertise: new RegExp(search, 'i') }
            ];
        }
        // Build sort object
        const sort = {};
        sort[sortBy] = sortOrder === 'asc' ? 1 : -1;
        // Calculate pagination
        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const skip = (pageNum - 1) * limitNum;
        // Execute query
        Training_1.default.find(filter)
            .populate('skills', 'name category')
            .sort(sort)
            .skip(skip)
            .limit(limitNum)
            .then((trainings) => __awaiter(void 0, void 0, void 0, function* () {
            const totalTrainings = yield Training_1.default.countDocuments(filter);
            const totalPages = Math.ceil(totalTrainings / limitNum);
            res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
                status: true,
                message: 'Corporate trainings retrieved successfully',
                data: {
                    trainings,
                    pagination: {
                        currentPage: pageNum,
                        totalPages,
                        totalTrainings,
                        limit: limitNum,
                        hasNextPage: pageNum < totalPages,
                        hasPrevPage: pageNum > 1
                    }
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
// Get training statistics
const getTrainingStatistics = (req, res) => {
    try {
        Training_1.default.aggregate([
            {
                $group: {
                    _id: null,
                    totalTrainings: { $sum: 1 },
                    activeTrainings: {
                        $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] }
                    },
                    inactiveTrainings: {
                        $sum: { $cond: [{ $eq: ['$status', 'inactive'] }, 1, 0] }
                    },
                    closedTrainings: {
                        $sum: { $cond: [{ $eq: ['$status', 'closed'] }, 1, 0] }
                    },
                    travelRequiredTrainings: {
                        $sum: { $cond: ['$travelRequired', 1, 0] }
                    },
                    materialsProvidedTrainings: {
                        $sum: { $cond: ['$studyMaterialsProvided', 1, 0] }
                    },
                    demoSessionTrainings: {
                        $sum: { $cond: ['$demoSessionBeforeConfirming', 1, 0] }
                    },
                    recommendationsTrainings: {
                        $sum: { $cond: ['$recommendationsFromPastClients', 1, 0] }
                    }
                }
            }
        ]).then((stats) => {
            // Get trainings by mode
            Training_1.default.aggregate([
                {
                    $group: {
                        _id: '$trainingMode',
                        count: { $sum: 1 }
                    }
                },
                { $sort: { count: -1 } }
            ]).then((modeStats) => {
                // Get trainings by experience level
                Training_1.default.aggregate([
                    {
                        $group: {
                            _id: '$minimumExperience',
                            count: { $sum: 1 }
                        }
                    },
                    { $sort: { count: -1 } }
                ]).then((experienceStats) => {
                    // Get trainings by duration
                    Training_1.default.aggregate([
                        {
                            $group: {
                                _id: {
                                    $switch: {
                                        branches: [
                                            { case: { $lte: ['$totalDurationDays', 7] }, then: '1 week or less' },
                                            { case: { $lte: ['$totalDurationDays', 30] }, then: '1 month or less' },
                                            { case: { $lte: ['$totalDurationDays', 90] }, then: '3 months or less' },
                                            { case: { $lte: ['$totalDurationDays', 180] }, then: '6 months or less' }
                                        ],
                                        default: 'More than 6 months'
                                    }
                                },
                                count: { $sum: 1 }
                            }
                        },
                        { $sort: { count: -1 } }
                    ]).then((durationStats) => {
                        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
                            status: true,
                            message: 'Training statistics retrieved successfully',
                            data: {
                                overview: stats[0] || {
                                    totalTrainings: 0,
                                    activeTrainings: 0,
                                    inactiveTrainings: 0,
                                    closedTrainings: 0,
                                    travelRequiredTrainings: 0,
                                    materialsProvidedTrainings: 0,
                                    demoSessionTrainings: 0,
                                    recommendationsTrainings: 0
                                },
                                trainingModes: modeStats,
                                experienceLevels: experienceStats,
                                durationRanges: durationStats
                            }
                        });
                    });
                });
            });
        }).catch((error) => (0, ErrorHandler_1.dbError)(error, res));
    }
    catch (error) {
        res.status(ResponseCode_1.ResponseCode.SERVER_ERROR).json({
            status: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};
const TrainingListManagementController = {
    getAllTrainings,
    getTrainingDetails,
    getTrainingsByCorporate,
    getTrainingStatistics
};
exports.default = TrainingListManagementController;

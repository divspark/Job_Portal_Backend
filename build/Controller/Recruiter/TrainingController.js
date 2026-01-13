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
exports.GetTrainingStats = exports.GetPublicTraining = exports.GetActiveTrainings = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const ResponseCode_1 = require("../../Lib/Utils/ResponseCode");
const Training_1 = __importDefault(require("../../Model/Training"));
const ErrorHandler_1 = require("../../Lib/Utils/ErrorHandler");
/**
 * Get all active trainings (public endpoint)
 */
const GetActiveTrainings = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        // Parse pagination parameters
        const page = parseInt(req.query.page || '1', 10);
        const limit = parseInt(req.query.limit || '10', 10);
        const skip = (page - 1) * limit;
        // Parse filter parameters
        const search = req.query.search || '';
        const trainingMode = req.query.trainingMode || '';
        const minimumExperience = req.query.minimumExperience || '';
        const skillsParam = req.query.skills || '';
        // Parse sort parameters
        const sortBy = req.query.sortBy || 'createdAt';
        const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;
        // Build match stage for filtering
        const matchStage = {
            status: 'active' // Only show active trainings
        };
        // Add search filter if provided
        if (search) {
            matchStage.$or = [
                { title: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
                { qualificationsRequired: { $regex: search, $options: 'i' } }
            ];
        }
        // Add training mode filter if provided
        if (trainingMode) {
            matchStage.trainingMode = trainingMode;
        }
        // Add minimum experience filter if provided
        if (minimumExperience) {
            matchStage.minimumExperience = minimumExperience;
        }
        // Add skills filter if provided
        if (skillsParam) {
            const skillIds = skillsParam.split(',').map(id => {
                try {
                    return new mongoose_1.default.Types.ObjectId(id.trim());
                }
                catch (_a) {
                    return null;
                }
            }).filter(id => id !== null);
            if (skillIds.length > 0) {
                matchStage.skills = { $in: skillIds };
            }
        }
        // Build sort object
        const sortStage = {};
        sortStage[sortBy] = sortOrder;
        // Execute aggregation pipeline
        const trainings = yield Training_1.default.aggregate([
            { $match: matchStage },
            {
                $lookup: {
                    from: 'skills',
                    localField: 'skills',
                    foreignField: '_id',
                    as: 'skillDetails'
                }
            },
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
            { $skip: skip },
            { $limit: limit },
            {
                $project: {
                    _id: 1,
                    title: 1,
                    description: 1,
                    trainingMode: 1,
                    sessionFrequency: 1,
                    totalDurationDays: 1,
                    hoursPerDay: 1,
                    minimumExperience: 1,
                    subjectMatterExpertise: 1,
                    qualificationsRequired: 1,
                    sessionsExpected: 1,
                    travelRequired: 1,
                    languagesFluent: 1,
                    participantsPerBatch: 1,
                    studyMaterialsProvided: 1,
                    demoSessionBeforeConfirming: 1,
                    createdAt: 1,
                    skillDetails: {
                        _id: 1,
                        name: 1
                    },
                    companyDetails: {
                        companyName: '$companyDetails.basicInformation.companyName',
                        companyLogo: '$companyDetails.basicInformation.companyLogo',
                        companyWebsite: '$companyDetails.basicInformation.companyWebsite'
                    }
                }
            }
        ]);
        // Get total count for pagination
        const totalTrainings = yield Training_1.default.countDocuments(matchStage);
        // Calculate pagination info
        const totalPages = Math.ceil(totalTrainings / limit);
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
            status: true,
            message: 'Active trainings retrieved successfully',
            data: {
                trainings: trainings,
                pagination: {
                    currentPage: page,
                    totalPages: totalPages,
                    total: totalTrainings,
                    limit: limit,
                    hasNextPage: page < totalPages,
                    hasPrevPage: page > 1
                }
            }
        });
    }
    catch (error) {
        (0, ErrorHandler_1.dbError)(error, res);
    }
});
exports.GetActiveTrainings = GetActiveTrainings;
/**
 * Get a specific training by ID (public endpoint)
 */
const GetPublicTraining = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        // Validate training ID format
        if (!mongoose_1.default.Types.ObjectId.isValid(id)) {
            res.status(ResponseCode_1.ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: 'Invalid training ID format'
            });
            return;
        }
        // Use aggregation to get training with company and skill details
        const trainings = yield Training_1.default.aggregate([
            {
                $match: {
                    _id: new mongoose_1.default.Types.ObjectId(id),
                    status: 'active'
                }
            },
            {
                $lookup: {
                    from: 'skills',
                    localField: 'skills',
                    foreignField: '_id',
                    as: 'skillDetails'
                }
            },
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
            {
                $addFields: {
                    company: {
                        companyName: '$companyDetails.basicInformation.companyName',
                        companyLogo: '$companyDetails.basicInformation.companyLogo',
                        companyWebsite: '$companyDetails.basicInformation.companyWebsite',
                        companyEmail: '$companyDetails.basicInformation.companyEmail',
                        companyPhone: '$companyDetails.basicInformation.companyPhone'
                    }
                }
            },
            {
                $project: {
                    companyDetails: 0
                }
            }
        ]);
        // Check if training exists and is active
        if (trainings.length === 0) {
            res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Training not found or not available'
            });
            return;
        }
        const training = trainings[0];
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
            status: true,
            message: 'Training details retrieved successfully',
            data: training
        });
    }
    catch (error) {
        (0, ErrorHandler_1.dbError)(error, res);
    }
});
exports.GetPublicTraining = GetPublicTraining;
/**
 * Get training statistics (public endpoint)
 */
const GetTrainingStats = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const stats = yield Training_1.default.aggregate([
            {
                $match: { status: 'active' }
            },
            {
                $group: {
                    _id: null,
                    totalTrainings: { $sum: 1 },
                    trainingModes: {
                        $push: '$trainingMode'
                    },
                    experienceLevels: {
                        $push: '$minimumExperience'
                    }
                }
            },
            {
                $project: {
                    _id: 0,
                    totalTrainings: 1,
                    modeDistribution: {
                        $reduce: {
                            input: '$trainingModes',
                            initialValue: {},
                            in: {
                                $mergeObjects: [
                                    '$$value',
                                    {
                                        $cond: [
                                            { $ne: [{ $type: { $getField: { field: '$$this', input: '$$value' } } }, 'missing'] },
                                            { $setField: { field: '$$this', input: '$$value', value: { $add: [{ $getField: { field: '$$this', input: '$$value' } }, 1] } } },
                                            { $setField: { field: '$$this', input: '$$value', value: 1 } }
                                        ]
                                    }
                                ]
                            }
                        }
                    },
                    experienceDistribution: {
                        $reduce: {
                            input: '$experienceLevels',
                            initialValue: {},
                            in: {
                                $mergeObjects: [
                                    '$$value',
                                    {
                                        $cond: [
                                            { $ne: [{ $type: { $getField: { field: '$$this', input: '$$value' } } }, 'missing'] },
                                            { $setField: { field: '$$this', input: '$$value', value: { $add: [{ $getField: { field: '$$this', input: '$$value' } }, 1] } } },
                                            { $setField: { field: '$$this', input: '$$value', value: 1 } }
                                        ]
                                    }
                                ]
                            }
                        }
                    }
                }
            }
        ]);
        const result = stats.length > 0 ? stats[0] : {
            totalTrainings: 0,
            modeDistribution: {},
            experienceDistribution: {}
        };
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
            status: true,
            message: 'Training statistics retrieved successfully',
            data: result
        });
    }
    catch (error) {
        (0, ErrorHandler_1.dbError)(error, res);
    }
});
exports.GetTrainingStats = GetTrainingStats;
exports.default = {
    GetActiveTrainings: exports.GetActiveTrainings,
    GetPublicTraining: exports.GetPublicTraining,
    GetTrainingStats: exports.GetTrainingStats
};

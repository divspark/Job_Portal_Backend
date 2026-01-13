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
exports.getTrainingById = exports.getTrainings = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const Training_1 = __importDefault(require("../../Model/Training"));
const ResponseCode_1 = require("../../Lib/Utils/ResponseCode");
const ErrorHandler_1 = require("../../Lib/Utils/ErrorHandler");
/**
 * Get all active trainings for trainers to browse and apply
 */
const getTrainings = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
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
        // Add search filter
        if (search) {
            matchStage.$or = [
                { title: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
                { subjectMatterExpertise: { $regex: search, $options: 'i' } },
                { qualificationsRequired: { $regex: search, $options: 'i' } }
            ];
        }
        // Add training mode filter
        if (trainingMode) {
            matchStage.trainingMode = trainingMode;
        }
        // Add minimum experience filter
        if (minimumExperience) {
            matchStage.minimumExperience = minimumExperience;
        }
        // Add skills filter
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
        const [trainings, totalCount] = yield Promise.all([
            Training_1.default.aggregate([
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
                {
                    $addFields: {
                        company: {
                            _id: '$companyDetails._id',
                            companyName: '$companyDetails.basicInformation.companyName',
                            companyLogo: '$companyDetails.basicInformation.companyLogo',
                            companyEmail: '$companyDetails.basicInformation.companyEmail',
                            industryType: '$companyDetails.industryType',
                            city: '$companyDetails.city',
                            state: '$companyDetails.state'
                        }
                    }
                },
                {
                    $project: {
                        companyDetails: 0
                    }
                },
                { $sort: sortStage },
                { $skip: skip },
                { $limit: limit }
            ]),
            Training_1.default.countDocuments(matchStage)
        ]);
        const totalPages = Math.ceil(totalCount / limit);
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
            status: true,
            message: 'Trainings retrieved successfully',
            data: {
                trainings,
                pagination: {
                    currentPage: page,
                    totalPages,
                    total: totalCount,
                    limit,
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
exports.getTrainings = getTrainings;
/**
 * Get specific training details by ID
 */
const getTrainingById = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { id } = req.params;
        // Validate training ID
        if (!mongoose_1.default.Types.ObjectId.isValid(id)) {
            res.status(ResponseCode_1.ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: 'Invalid training ID format'
            });
            return;
        }
        // Get training with company and skill details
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
                        _id: '$companyDetails._id',
                        companyName: '$companyDetails.basicInformation.companyName',
                        companyLogo: '$companyDetails.basicInformation.companyLogo',
                        companyEmail: '$companyDetails.basicInformation.companyEmail',
                        companyWebsite: '$companyDetails.basicInformation.websiteURL',
                        companyDescription: '$companyDetails.basicInformation.companyDescription',
                        industryType: '$companyDetails.industryType',
                        city: '$companyDetails.city',
                        state: '$companyDetails.state'
                    }
                }
            },
            {
                $project: {
                    companyDetails: 0
                }
            }
        ]);
        if (trainings.length === 0) {
            res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Training not found or not available'
            });
            return;
        }
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
            status: true,
            message: 'Training details retrieved successfully',
            data: trainings[0]
        });
    }
    catch (error) {
        (0, ErrorHandler_1.dbError)(error, res);
    }
});
exports.getTrainingById = getTrainingById;
const TrainerTrainingController = {
    getTrainings: exports.getTrainings,
    getTrainingById: exports.getTrainingById
};
exports.default = TrainerTrainingController;

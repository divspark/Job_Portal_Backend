import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { Res } from '../../Lib/DataTypes/Common';
import { ResponseCode } from '../../Lib/Utils/ResponseCode';
import TrainingModel from '../../Model/Training';
import { dbError } from '../../Lib/Utils/ErrorHandler';
import { TrainingModelType } from '../../Lib/DataTypes/Models/Training';

interface PublicTrainingQuery {
    page?: string;
    limit?: string;
    search?: string;
    trainingMode?: string;
    minimumExperience?: string;
    skills?: string; // Comma-separated skill IDs
    sortBy?: string;
    sortOrder?: string;
}

/**
 * Get all active trainings (public endpoint)
 */
export const GetActiveTrainings = async (
    req: Request<any, any, any, PublicTrainingQuery>,
    res: Response<Res<any>>
): Promise<void> => {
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
        const matchStage: any = {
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
                    return new mongoose.Types.ObjectId(id.trim());
                } catch {
                    return null;
                }
            }).filter(id => id !== null);

            if (skillIds.length > 0) {
                matchStage.skills = { $in: skillIds };
            }
        }

        // Build sort object
        const sortStage: any = {};
        sortStage[sortBy] = sortOrder;

        // Execute aggregation pipeline
        const trainings = await TrainingModel.aggregate([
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
        const totalTrainings = await TrainingModel.countDocuments(matchStage);

        // Calculate pagination info
        const totalPages = Math.ceil(totalTrainings / limit);

        res.status(ResponseCode.SUCCESS).json({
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
    } catch (error) {
        dbError(error, res);
    }
};

/**
 * Get a specific training by ID (public endpoint)
 */
export const GetPublicTraining = async (
    req: Request<{ id: string }>,
    res: Response<Res<TrainingModelType>>
): Promise<void> => {
    try {
        const { id } = req.params;

        // Validate training ID format
        if (!mongoose.Types.ObjectId.isValid(id)) {
            res.status(ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: 'Invalid training ID format'
            });
            return;
        }

        // Use aggregation to get training with company and skill details
        const trainings = await TrainingModel.aggregate([
            {
                $match: {
                    _id: new mongoose.Types.ObjectId(id),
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
            res.status(ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Training not found or not available'
            });
            return;
        }

        const training = trainings[0];

        res.status(ResponseCode.SUCCESS).json({
            status: true,
            message: 'Training details retrieved successfully',
            data: training
        });
    } catch (error) {
        dbError(error, res);
    }
};

/**
 * Get training statistics (public endpoint)
 */
export const GetTrainingStats = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const stats = await TrainingModel.aggregate([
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

        res.status(ResponseCode.SUCCESS).json({
            status: true,
            message: 'Training statistics retrieved successfully',
            data: result
        });
    } catch (error) {
        dbError(error, res);
    }
};

export default {
    GetActiveTrainings,
    GetPublicTraining,
    GetTrainingStats
};

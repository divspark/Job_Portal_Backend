import { Request, Response } from 'express';
import mongoose from 'mongoose';
import TrainingModel from '../../Model/Training';
import { Res } from '../../Lib/DataTypes/Common';
import { ResponseCode } from '../../Lib/Utils/ResponseCode';
import { dbError } from '../../Lib/Utils/ErrorHandler';

interface TrainingListQuery {
    page?: string;
    limit?: string;
    search?: string;
    trainingMode?: string;
    minimumExperience?: string;
    skills?: string;
    sortBy?: string;
    sortOrder?: string;
}

/**
 * Get all active trainings for trainers to browse and apply
 */
export const getTrainings = async (
    req: Request<any, any, any, TrainingListQuery>,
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
        const [trainings, totalCount] = await Promise.all([
            TrainingModel.aggregate([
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
            TrainingModel.countDocuments(matchStage)
        ]);

        const totalPages = Math.ceil(totalCount / limit);

        res.status(ResponseCode.SUCCESS).json({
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
    } catch (error) {
        dbError(error, res);
    }
};

/**
 * Get specific training details by ID
 */
export const getTrainingById = async (
    req: Request<{ id: string }>,
    res: Response<Res<any>>
): Promise<void> => {
    try {
        const { id } = req.params;

        // Validate training ID
        if (!mongoose.Types.ObjectId.isValid(id)) {
            res.status(ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: 'Invalid training ID format'
            });
            return;
        }

        // Get training with company and skill details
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
            res.status(ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Training not found or not available'
            });
            return;
        }

        res.status(ResponseCode.SUCCESS).json({
            status: true,
            message: 'Training details retrieved successfully',
            data: trainings[0]
        });
    } catch (error) {
        dbError(error, res);
    }
};

const TrainerTrainingController = {
    getTrainings,
    getTrainingById
};

export default TrainerTrainingController;


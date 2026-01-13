import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { Res } from '../../Lib/DataTypes/Common';
import { ResponseCode } from '../../Lib/Utils/ResponseCode';
import TrainingModel from '../../Model/Training';
import CorporateModel from '../../Model/Corporate';
import TrainingApplicationModel from '../../Model/TrainingApplication';
import { dbError, InputValidator } from '../../Lib/Utils/ErrorHandler';
import { TrainingPostRequest, TrainingUpdateRequest } from '../../Lib/DataTypes/Requests/Corporate/Training';
import { TrainingModelType } from '../../Lib/DataTypes/Models/Training';

interface PaginationQuery {
    page?: string;
    limit?: string;
    search?: string;
    trainingMode?: string;
    minimumExperience?: string;
    status?: string;
    sortBy?: string;
    sortOrder?: string;
}

/**
 * Create a new training post
 */
export const CreateTraining = async (
    req: Request<any, any, TrainingPostRequest>,
    res: Response<Res<TrainingModelType>>
): Promise<void> => {
    try {
        // Since all fields are optional, we don't need strict validation
        // Just validate the basic structure if needed
        
        // Create new training
        const training = new TrainingModel({
            ...req.body,
            postedBy: req.User?._id,
            status: 'pending' // Pending approval by admin
        });

        const savedTraining = await training.save();
        await savedTraining.populate(['skills', 'postedBy']);

        res.status(ResponseCode.SUCCESS).json({
            status: true,
            message: 'Training created successfully',
            data: savedTraining
        });
    } catch (error) {
        dbError(error, res);
    }
};

/**
 * Update an existing training
 */
export const UpdateTraining = async (
    req: Request<{ id: string }, any, TrainingUpdateRequest>,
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

        // Find training and verify ownership
        const training = await TrainingModel.findOne({
            _id: id,
            postedBy: req.User?._id
        });

        if (!training) {
            res.status(ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Training not found or you do not have permission to update it'
            });
            return;
        }

        // Update training
        const updatedTraining = await TrainingModel.findByIdAndUpdate(
            id,
            { $set: req.body },
            { new: true, runValidators: true }
        ).populate(['skills', 'postedBy']);

        res.status(ResponseCode.SUCCESS).json({
            status: true,
            message: 'Training updated successfully',
            data: updatedTraining!
        });
    } catch (error) {
        dbError(error, res);
    }
};

/**
 * Get all trainings posted by the current corporate user
 */
export const GetMyTrainings = async (
    req: Request<any, any, any, PaginationQuery>,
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
        const status = req.query.status || '';

        // Parse sort parameters
        const sortBy = req.query.sortBy || 'createdAt';
        const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;

        // Build match stage for filtering
        const matchStage: any = {
            postedBy: new mongoose.Types.ObjectId(req.User?._id)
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

        // Only apply status filter if a specific status is provided
        if (status && status.trim() !== '') {
            matchStage.status = status;
        }

        // Build sort object
        const sortStage: any = {};
        sortStage[sortBy] = sortOrder;

        const [trainings, trainingCount] = await Promise.all([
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
                { $sort: sortStage },
                { $project: { __v: 0 } },
                { $skip: skip },
                { $limit: limit }
            ]),
            TrainingModel.countDocuments(matchStage)
        ]);

        // Get additional data for each training
        const enhancedTrainings = await Promise.all(trainings.map(async (training) => {
            // Get corporate details
            const corporate = await CorporateModel.findById(training.postedBy).select('basicInformation spocInformation');
            
            // Get application statistics
            const applicationStats = await TrainingApplicationModel.aggregate([
                { $match: { trainingId: training._id } },
                {
                    $group: {
                        _id: null,
                        totalApplications: { $sum: 1 },
                        pendingApplications: {
                            $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
                        },
                        shortlistedApplications: {
                            $sum: { $cond: [{ $eq: ['$status', 'shortlisted'] }, 1, 0] }
                        },
                        enrolledApplications: {
                            $sum: { $cond: [{ $eq: ['$status', 'enrolled'] }, 1, 0] }
                        },
                        completedApplications: {
                            $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
                        }
                    }
                }
            ]);

            const stats = applicationStats[0] || {
                totalApplications: 0,
                pendingApplications: 0,
                shortlistedApplications: 0,
                enrolledApplications: 0,
                completedApplications: 0
            };

            return {
                ...training,
                // Location information (only for hybrid and in-person training)
                location: (training.trainingMode === 'hybrid' || training.trainingMode === 'in-person') ? {
                    address: training.address || '',
                    city: training.city || '',
                    state: training.state || '',
                    pincode: training.pincode || ''
                } : null,
                // Posted by details
                postedBy: corporate ? {
                    _id: corporate._id,
                    companyName: corporate.basicInformation?.companyName || 'N/A',
                    companyLogo: corporate.basicInformation?.companyLogo || '',
                    companyEmail: corporate.basicInformation?.companyEmail || '',
                    companyType: corporate.basicInformation?.companyType || '',
                    websiteURL: corporate.basicInformation?.websiteURL || '',
                    companyContactNumber: corporate.basicInformation?.companyContactNumber || null,
                    spocName: corporate.spocInformation?.fullName || 'N/A'
                } : {
                    _id: null,
                    companyName: 'N/A',
                    companyLogo: '',
                    companyEmail: '',
                    companyType: '',
                    websiteURL: '',
                    companyContactNumber: null,
                    spocName: 'N/A'
                },
                // Application statistics
                applicationStats: stats
            };
        }));

        // Calculate pagination info
        const totalPages = Math.ceil(trainingCount / limit);

        res.status(ResponseCode.SUCCESS).json({
            status: true,
            message: 'Trainings retrieved successfully',
            data: enhancedTrainings,
            pagination: {
                total: trainingCount,
                currentPage: page,
                totalPages: totalPages,
                limit: limit,
                hasNextPage: page < totalPages,
                hasPrevPage: page > 1
            }
        });
    } catch (error) {
        dbError(error, res);
    }
};

/**
 * Get a specific training by ID
 */
export const GetTraining = async (
    req: Request<{ id: string }>,
    res: Response<Res<any>>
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

        // Find training and verify ownership
        const training = await TrainingModel.findOne({
            _id: id,
            postedBy: req.User?._id
        }).populate(['skills', 'postedBy']);

        if (!training) {
            res.status(ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Training not found or you do not have permission to view it'
            });
            return;
        }

        // Get application statistics
        const applicationStats = await TrainingApplicationModel.aggregate([
            { $match: { trainingId: new mongoose.Types.ObjectId(id) } },
            {
                $group: {
                    _id: null,
                    totalApplications: { $sum: 1 },
                    pendingApplications: {
                        $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
                    },
                    shortlistedApplications: {
                        $sum: { $cond: [{ $eq: ['$status', 'shortlisted'] }, 1, 0] }
                    },
                    enrolledApplications: {
                        $sum: { $cond: [{ $eq: ['$status', 'enrolled'] }, 1, 0] }
                    },
                    completedApplications: {
                        $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
                    }
                }
            }
        ]);

        const stats = applicationStats[0] || {
            totalApplications: 0,
            pendingApplications: 0,
            shortlistedApplications: 0,
            enrolledApplications: 0,
            completedApplications: 0
        };

        // Enhanced training response with all requested data
        const enhancedTraining = {
            ...training.toObject(),
            // Location information (address, city, state, pincode)
            address: training.address || '',
            city: training.city || '',
            state: training.state || '',
            pincode: training.pincode || '',
            // Number of applied candidates
            numberOfAppliedCandidates: stats.totalApplications,
            // Application statistics
            applicationStats: stats
        };

        res.status(ResponseCode.SUCCESS).json({
            status: true,
            message: 'Training details retrieved successfully',
            data: enhancedTraining
        });
    } catch (error) {
        dbError(error, res);
    }
};

/**
 * Delete a training
 */
export const DeleteTraining = async (
    req: Request<{ id: string }>,
    res: Response<Res<null>>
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

        // Find and delete training, verify ownership
        const deletedTraining = await TrainingModel.findOneAndDelete({
            _id: id,
            postedBy: req.User?._id
        });

        if (!deletedTraining) {
            res.status(ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Training not found or you do not have permission to delete it'
            });
            return;
        }

        res.status(ResponseCode.SUCCESS).json({
            status: true,
            message: 'Training deleted successfully',
            data: null
        });
    } catch (error) {
        dbError(error, res);
    }
};

/**
 * Activate/Deactivate a training
 */
export const ToggleTrainingStatus = async (
    req: Request<{ id: string }, any, { status: 'active' | 'inactive' | 'closed' }>,
    res: Response<Res<TrainingModelType>>
): Promise<void> => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        // Validate training ID format
        if (!mongoose.Types.ObjectId.isValid(id)) {
            res.status(ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: 'Invalid training ID format'
            });
            return;
        }

        // Validate status
        if (!['active', 'inactive', 'closed'].includes(status)) {
            res.status(ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: 'Invalid status. Must be active, inactive, or closed'
            });
            return;
        }

        // Update training status
        const updatedTraining = await TrainingModel.findOneAndUpdate(
            { _id: id, postedBy: req.User?._id },
            { $set: { status } },
            { new: true, runValidators: true }
        ).populate(['skills', 'postedBy']);

        if (!updatedTraining) {
            res.status(ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Training not found or you do not have permission to update it'
            });
            return;
        }

        res.status(ResponseCode.SUCCESS).json({
            status: true,
            message: `Training ${status === 'active' ? 'activated' : status === 'inactive' ? 'deactivated' : 'closed'} successfully`,
            data: updatedTraining
        });
    } catch (error) {
        dbError(error, res);
    }
};

export default {
    CreateTraining,
    UpdateTraining,
    GetMyTrainings,
    GetTraining,
    DeleteTraining,
    ToggleTrainingStatus
};

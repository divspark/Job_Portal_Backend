import { Request, Response } from 'express';
import mongoose from 'mongoose';
import TrainingModel from '../../Model/Training';
import { Res } from '../../Lib/DataTypes/Common';
import { ResponseCode } from '../../Lib/Utils/ResponseCode';
import { dbError, InputValidator } from '../../Lib/Utils/ErrorHandler';

/**
 * Admin update any training
 */
export const updateTraining = async (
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

        // Find the training
        const training = await TrainingModel.findById(id);

        if (!training) {
            res.status(ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Training not found'
            });
            return;
        }

        // Update training with provided fields
        const updatedTraining = await TrainingModel.findByIdAndUpdate(
            id,
            { $set: req.body },
            { new: true, runValidators: true }
        ).populate(['skills', 'postedBy']);

        res.status(ResponseCode.SUCCESS).json({
            status: true,
            message: 'Training updated successfully',
            data: updatedTraining
        });
    } catch (error) {
        dbError(error, res);
    }
};

/**
 * Admin update training status
 */
export const updateTrainingStatus = async (
    req: Request<{ id: string }>,
    res: Response<Res<any>>
): Promise<void> => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        // Validate
        if (!mongoose.Types.ObjectId.isValid(id)) {
            res.status(ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: 'Invalid training ID format'
            });
            return;
        }

        if (!['pending', 'active', 'inactive', 'closed'].includes(status)) {
            res.status(ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: 'Invalid status. Must be pending, active, inactive, or closed'
            });
            return;
        }

        // Update training status
        const updatedTraining = await TrainingModel.findByIdAndUpdate(
            id,
            { $set: { status } },
            { new: true }
        ).populate(['skills', 'postedBy']);

        if (!updatedTraining) {
            res.status(ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Training not found'
            });
            return;
        }

        res.status(ResponseCode.SUCCESS).json({
            status: true,
            message: `Training ${status === 'active' ? 'activated' : status === 'inactive' ? 'deactivated' : status === 'closed' ? 'closed' : 'updated'} successfully`,
            data: updatedTraining
        });
    } catch (error) {
        dbError(error, res);
    }
};

const TrainingEditController = {
    updateTraining,
    updateTrainingStatus
};

export default TrainingEditController;


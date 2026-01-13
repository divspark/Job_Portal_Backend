import { Request, Response } from 'express';
import mongoose from 'mongoose';
import JobModel from '../../Model/Job';
import { Res } from '../../Lib/DataTypes/Common';
import { ResponseCode } from '../../Lib/Utils/ResponseCode';
import { dbError, InputValidator } from '../../Lib/Utils/ErrorHandler';

/**
 * Admin update any job
 */
export const updateJob = async (
    req: Request<{ id: string }>,
    res: Response<Res<any>>
): Promise<void> => {
    try {
        const { id } = req.params;

        // Validate job ID
        if (!mongoose.Types.ObjectId.isValid(id)) {
            res.status(ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: 'Invalid job ID format'
            });
            return;
        }

        // Find the job
        const job = await JobModel.findById(id);

        if (!job) {
            res.status(ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Job not found'
            });
            return;
        }

        // Update job with provided fields
        const updatedJob = await JobModel.findByIdAndUpdate(
            id,
            { $set: req.body },
            { new: true, runValidators: true }
        ).populate(['requiredSkills', 'postedBy']);

        res.status(ResponseCode.SUCCESS).json({
            status: true,
            message: 'Job updated successfully',
            data: updatedJob
        });
    } catch (error) {
        dbError(error, res);
    }
};

/**
 * Admin update job status
 */
export const updateJobStatus = async (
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
                message: 'Invalid job ID format'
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

        // Update job status
        const updatedJob = await JobModel.findByIdAndUpdate(
            id,
            { $set: { status } },
            { new: true }
        ).populate(['requiredSkills', 'postedBy']);

        if (!updatedJob) {
            res.status(ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Job not found'
            });
            return;
        }

        res.status(ResponseCode.SUCCESS).json({
            status: true,
            message: `Job ${status === 'active' ? 'activated' : status === 'inactive' ? 'deactivated' : status === 'closed' ? 'closed' : 'updated'} successfully`,
            data: updatedJob
        });
    } catch (error) {
        dbError(error, res);
    }
};

const JobEditController = {
    updateJob,
    updateJobStatus
};

export default JobEditController;


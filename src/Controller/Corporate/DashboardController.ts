import { Request, Response } from 'express';
import mongoose from 'mongoose';
import JobApplicationModel, { JobApplicationStatus } from '../../Model/JobApplication';
import TrainingApplicationModel, { TrainingApplicationStatus } from '../../Model/TrainingApplication';
import JobModel from '../../Model/Job';
import TrainingModel from '../../Model/Training';
import { Res } from '../../Lib/DataTypes/Common';
import { ResponseCode } from '../../Lib/Utils/ResponseCode';
import { dbError } from '../../Lib/Utils/ErrorHandler';

interface CorporateDashboardTotals {
    activeJobs: number;
    activeTrainings: number;
    totalApplications: number;
    totalShortlisted: number;
    interviewsScheduled: number;
    hired: number;
}

interface JobStatusBreakdown {
    jobId: string;
    jobTitle: string | null;
    status: string | null;
    totalApplications: number;
    shortlisted: number;
    interviewsScheduled: number;
    hired: number;
}

interface TrainingStatusBreakdown {
    trainingId: string;
    trainingTitle: string | null;
    status: string | null;
    totalApplications: number;
    shortlisted: number;
    interviewsScheduled: number;
    enrolled: number;
}

interface CorporateDashboardResponse {
    totals: CorporateDashboardTotals;
    jobStatusBreakdown: JobStatusBreakdown[];
    trainingStatusBreakdown: TrainingStatusBreakdown[];
    dateFilter?: {
        startDate?: string;
        endDate?: string;
    };
}

const SHORTLISTED_STATUSES: JobApplicationStatus[] = [
    JobApplicationStatus.SHORTLISTED,
    JobApplicationStatus.APPROVED
];

const SHORTLISTED_TRAINING_STATUSES: TrainingApplicationStatus[] = [
    TrainingApplicationStatus.SHORTLISTED,
    TrainingApplicationStatus.APPROVED
];

const getDashboardOverview = async (
    req: Request,
    res: Response<Res<CorporateDashboardResponse>>
): Promise<void> => {
    try {
        console.log("getCorporateDashboardOverview");
        console.log(req.User);
        const corporateId = req.User?._id;

        if (!corporateId) {
            res.status(ResponseCode.AUTH_ERROR).json({
                status: false,
                message: 'Corporate not authenticated'
            });
            return;
        }

        const corporateObjectId = new mongoose.Types.ObjectId(corporateId);
        const { startDate, endDate } = req.query as { startDate?: string; endDate?: string };

        let startDateObj: Date | undefined;
        let endDateObj: Date | undefined;

        if (startDate) {
            const parsed = new Date(startDate);
            if (!Number.isNaN(parsed.getTime())) {
                parsed.setHours(0, 0, 0, 0);
                startDateObj = parsed;
            }
        }

        if (endDate) {
            const parsed = new Date(endDate);
            if (!Number.isNaN(parsed.getTime())) {
                parsed.setHours(23, 59, 59, 999);
                endDateObj = parsed;
            }
        }

        // Get active jobs count
        const activeJobsCount = await JobModel.countDocuments({
            postedBy: corporateObjectId,
            status: 'active'
        });

        // Get active trainings count
        const activeTrainingsCount = await TrainingModel.countDocuments({
            postedBy: corporateObjectId,
            status: 'active'
        });

        // Get all active job IDs for this corporate
        const activeJobIds = await JobModel.find({
            postedBy: corporateObjectId,
            status: 'active'
        }).distinct('_id').then((ids: any) => 
            ids.map((id: any) => new mongoose.Types.ObjectId(id))
        );

        // Get all active training IDs for this corporate
        const activeTrainingIds = await TrainingModel.find({
            postedBy: corporateObjectId,
            status: 'active'
        }).distinct('_id').then((ids: any) => 
            ids.map((id: any) => new mongoose.Types.ObjectId(id))
        );

        // Build match stage for job applications
        const jobApplicationMatchStage: Record<string, unknown> = {
            isActive: true,
            jobId: { $in: activeJobIds }
        };

        // Build match stage for training applications
        const trainingApplicationMatchStage: Record<string, unknown> = {
            isActive: true,
            trainingId: { $in: activeTrainingIds }
        };

        // Add date filters if provided
        if (startDateObj || endDateObj) {
            const dateFilter: Record<string, Date> = {};
            if (startDateObj) {
                dateFilter.$gte = startDateObj;
            }
            if (endDateObj) {
                dateFilter.$lte = endDateObj;
            }
            jobApplicationMatchStage.applicationDate = dateFilter;
            trainingApplicationMatchStage.applicationDate = dateFilter;
        }

        // Get total applications for jobs
        const totalJobApplications = await JobApplicationModel.countDocuments(jobApplicationMatchStage);

        // Get total applications for trainings
        const totalTrainingApplications = await TrainingApplicationModel.countDocuments(trainingApplicationMatchStage);

        // Get shortlisted job applications
        const shortlistedJobApplications = await JobApplicationModel.countDocuments({
            ...jobApplicationMatchStage,
            status: { $in: SHORTLISTED_STATUSES }
        });

        // Get shortlisted training applications
        const shortlistedTrainingApplications = await TrainingApplicationModel.countDocuments({
            ...trainingApplicationMatchStage,
            status: { $in: SHORTLISTED_TRAINING_STATUSES }
        });

        // Get interviews scheduled for jobs
        const interviewsScheduledJobs = await JobApplicationModel.countDocuments({
            ...jobApplicationMatchStage,
            status: JobApplicationStatus.INTERVIEW_SCHEDULED
        });

        // Get interviews scheduled for trainings (using corporateReview.interviewDate as indicator)
        const interviewsScheduledTrainings = await TrainingApplicationModel.countDocuments({
            ...trainingApplicationMatchStage,
            'corporateReview.interviewDate': { $exists: true, $ne: null }
        });

        // Get hired candidates for jobs (ACCEPTED status)
        const hiredJobs = await JobApplicationModel.countDocuments({
            ...jobApplicationMatchStage,
            status: JobApplicationStatus.ACCEPTED
        });

        // Get enrolled/completed candidates for trainings
        const enrolledTrainings = await TrainingApplicationModel.countDocuments({
            ...trainingApplicationMatchStage,
            status: { $in: [TrainingApplicationStatus.ENROLLED, TrainingApplicationStatus.COMPLETED] }
        });

        const totals: CorporateDashboardTotals = {
            activeJobs: activeJobsCount,
            activeTrainings: activeTrainingsCount,
            totalApplications: totalJobApplications + totalTrainingApplications,
            totalShortlisted: shortlistedJobApplications + shortlistedTrainingApplications,
            interviewsScheduled: interviewsScheduledJobs + interviewsScheduledTrainings,
            hired: hiredJobs + enrolledTrainings
        };

        // Get job status breakdown
        const jobStatusBreakdownAggregation = await JobApplicationModel.aggregate<{
            _id: mongoose.Types.ObjectId;
            jobTitle?: string;
            jobStatus?: string;
            totalApplications: number;
            shortlisted: number;
            interviewsScheduled: number;
            hired: number;
        }>([
            { $match: jobApplicationMatchStage },
            {
                $lookup: {
                    from: 'jobs',
                    localField: 'jobId',
                    foreignField: '_id',
                    as: 'job'
                }
            },
            { $unwind: { path: '$job', preserveNullAndEmptyArrays: true } },
            {
                $group: {
                    _id: '$jobId',
                    jobTitle: { $first: '$job.jobTitle' },
                    jobStatus: { $first: '$job.status' },
                    totalApplications: { $sum: 1 },
                    shortlisted: {
                        $sum: {
                            $cond: [{ $in: ['$status', SHORTLISTED_STATUSES] }, 1, 0]
                        }
                    },
                    interviewsScheduled: {
                        $sum: {
                            $cond: [{ $eq: ['$status', JobApplicationStatus.INTERVIEW_SCHEDULED] }, 1, 0]
                        }
                    },
                    hired: {
                        $sum: {
                            $cond: [{ $eq: ['$status', JobApplicationStatus.ACCEPTED] }, 1, 0]
                        }
                    }
                }
            },
            { $sort: { totalApplications: -1 } }
        ]);

        const jobStatusBreakdown: JobStatusBreakdown[] = jobStatusBreakdownAggregation.map(
            (item) => ({
                jobId: item._id?.toString() ?? '',
                jobTitle: item.jobTitle ?? null,
                status: item.jobStatus ?? null,
                totalApplications: item.totalApplications ?? 0,
                shortlisted: item.shortlisted ?? 0,
                interviewsScheduled: item.interviewsScheduled ?? 0,
                hired: item.hired ?? 0
            })
        );

        // Get training status breakdown
        const trainingStatusBreakdownAggregation = await TrainingApplicationModel.aggregate<{
            _id: mongoose.Types.ObjectId;
            trainingTitle?: string;
            trainingStatus?: string;
            totalApplications: number;
            shortlisted: number;
            interviewsScheduled: number;
            enrolled: number;
        }>([
            { $match: trainingApplicationMatchStage },
            {
                $lookup: {
                    from: 'trainings',
                    localField: 'trainingId',
                    foreignField: '_id',
                    as: 'training'
                }
            },
            { $unwind: { path: '$training', preserveNullAndEmptyArrays: true } },
            {
                $group: {
                    _id: '$trainingId',
                    trainingTitle: { $first: '$training.title' },
                    trainingStatus: { $first: '$training.status' },
                    totalApplications: { $sum: 1 },
                    shortlisted: {
                        $sum: {
                            $cond: [{ $in: ['$status', SHORTLISTED_TRAINING_STATUSES] }, 1, 0]
                        }
                    },
                    interviewsScheduled: {
                        $sum: {
                            $cond: [
                                {
                                    $and: [
                                        { $ne: [{ $ifNull: ['$corporateReview', null] }, null] },
                                        { $ne: [{ $ifNull: ['$corporateReview.interviewDate', null] }, null] }
                                    ]
                                },
                                1,
                                0
                            ]
                        }
                    },
                    enrolled: {
                        $sum: {
                            $cond: [
                                {
                                    $in: [
                                        '$status',
                                        [TrainingApplicationStatus.ENROLLED, TrainingApplicationStatus.COMPLETED]
                                    ]
                                },
                                1,
                                0
                            ]
                        }
                    }
                }
            },
            { $sort: { totalApplications: -1 } }
        ]);

        const trainingStatusBreakdown: TrainingStatusBreakdown[] = trainingStatusBreakdownAggregation.map(
            (item) => ({
                trainingId: item._id?.toString() ?? '',
                trainingTitle: item.trainingTitle ?? null,
                status: item.trainingStatus ?? null,
                totalApplications: item.totalApplications ?? 0,
                shortlisted: item.shortlisted ?? 0,
                interviewsScheduled: item.interviewsScheduled ?? 0,
                enrolled: item.enrolled ?? 0
            })
        );

        res.status(ResponseCode.SUCCESS).json({
            status: true,
            data: {
                totals,
                jobStatusBreakdown,
                trainingStatusBreakdown,
                dateFilter: {
                    startDate: startDateObj?.toISOString(),
                    endDate: endDateObj?.toISOString()
                }
            },
            message: 'Corporate dashboard fetched successfully'
        });
    } catch (error) {
        dbError(error, res);
    }
};

const CorporateDashboardController = {
    getDashboardOverview
};

export default CorporateDashboardController;


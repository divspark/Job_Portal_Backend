import { Request, Response } from 'express';
import mongoose from 'mongoose';
import JobApplicationModel, { JobApplicationStatus } from '../../Model/JobApplication';
import TrainingApplicationModel, { TrainingApplicationStatus } from '../../Model/TrainingApplication';
import JobModel from '../../Model/Job';
import TrainingModel from '../../Model/Training';
import CorporateModel from '../../Model/Corporate';
import RecruiterModel from '../../Model/Recruiter';
import JobSeekerModel from '../../Model/JobSeeker';
import TrainerModel from '../../Model/Trainer';
import { Res } from '../../Lib/DataTypes/Common';
import { ResponseCode } from '../../Lib/Utils/ResponseCode';
import { dbError } from '../../Lib/Utils/ErrorHandler';

interface AdminDashboardTotals {
    activeCorporate: number;
    activePendingJobs: number;
    activeJobs: number;
    activeJobSeekers: number;
    activeTrainers: number;
    activeRecruiters: number;
    activeTrainings: number;
}

interface JobTrackerRow {
    jobId: string;
    jobTitle: string | null;
    companyId: string | null;
    companyName: string | null;
    jobStatus: string | null;
    totalApplied: number;
    totalApproved: number;
    totalHold: number;
    totalRejected: number;
    totalRecruiters: number;
}

interface TrainingTrackerRow {
    trainingId: string;
    trainingTitle: string | null;
    companyId: string | null;
    companyName: string | null;
    trainingStatus: string | null;
    totalApplied: number;
    totalApproved: number;
    totalHold: number;
    totalRejected: number;
    totalTrainers: number;
}

interface AdminDashboardResponse {
    totals: AdminDashboardTotals;
    jobTracker: JobTrackerRow[];
    trainingTracker: TrainingTrackerRow[];
}

const getDashboardOverview = async (
    req: Request,
    res: Response<Res<AdminDashboardResponse>>
): Promise<void> => {
    try {
        console.log("getAdminDashboardOverview");
        console.log(req.User);

        // Get total active corporate
        const activeCorporate = await CorporateModel.countDocuments({
            status: 'active'
        });

        // Get total active/pending jobs
        const activePendingJobs = await JobModel.countDocuments({
            status: { $in: ['active', 'pending'] }
        });

        // Get total active jobs
        const activeJobs = await JobModel.countDocuments({
            status: 'active'
        });

        // Get total active job seekers (count all job seekers)
        const activeJobSeekers = await JobSeekerModel.countDocuments({});

        // Get total active trainers (count all trainers)
        const activeTrainers = await TrainerModel.countDocuments({});

        // Get total active recruiters
        const activeRecruiters = await RecruiterModel.countDocuments({
            status: 'active'
        });

        // Get total active trainings
        const activeTrainings = await TrainingModel.countDocuments({
            status: 'active'
        });

        const totals: AdminDashboardTotals = {
            activeCorporate,
            activePendingJobs,
            activeJobs,
            activeJobSeekers,
            activeTrainers,
            activeRecruiters,
            activeTrainings
        };

        // Get job tracker breakdown
        const jobTrackerAggregation = await JobApplicationModel.aggregate<{
            _id: mongoose.Types.ObjectId;
            jobTitle?: string;
            jobStatus?: string;
            companyId?: mongoose.Types.ObjectId;
            companyName?: string;
            totalApplied: number;
            totalApproved: number;
            totalHold: number;
            totalRejected: number;
            totalRecruiters: number;
        }>([
            {
                $match: {
                    isActive: true
                }
            },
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
                $lookup: {
                    from: 'corporates',
                    localField: 'job.postedBy',
                    foreignField: '_id',
                    as: 'corporate'
                }
            },
            { $unwind: { path: '$corporate', preserveNullAndEmptyArrays: true } },
            {
                $group: {
                    _id: '$jobId',
                    jobTitle: { $first: '$job.jobTitle' },
                    jobStatus: { $first: '$job.status' },
                    companyId: { $first: '$job.postedBy' },
                    companyName: { $first: '$corporate.basicInformation.companyName' },
                    totalApplied: { $sum: 1 },
                    totalApproved: {
                        $sum: {
                            $cond: [{ $eq: ['$status', JobApplicationStatus.APPROVED] }, 1, 0]
                        }
                    },
                    totalHold: {
                        $sum: {
                            $cond: [{ $eq: ['$status', JobApplicationStatus.HOLD] }, 1, 0]
                        }
                    },
                    totalRejected: {
                        $sum: {
                            $cond: [{ $eq: ['$status', JobApplicationStatus.REJECTED] }, 1, 0]
                        }
                    },
                    recruiters: {
                        $addToSet: '$appliedBy'
                    }
                }
            },
            {
                $project: {
                    _id: 1,
                    jobTitle: 1,
                    jobStatus: 1,
                    companyId: 1,
                    companyName: 1,
                    totalApplied: 1,
                    totalApproved: 1,
                    totalHold: 1,
                    totalRejected: 1,
                    totalRecruiters: {
                        $size: {
                            $filter: {
                                input: '$recruiters',
                                as: 'recruiter',
                                cond: { $ne: ['$$recruiter', null] }
                            }
                        }
                    }
                }
            },
            { $sort: { totalApplied: -1 } }
        ]);

        const jobTracker: JobTrackerRow[] = jobTrackerAggregation.map((item) => ({
            jobId: item._id?.toString() ?? '',
            jobTitle: item.jobTitle ?? null,
            companyId: item.companyId?.toString() ?? null,
            companyName: item.companyName ?? null,
            jobStatus: item.jobStatus ?? null,
            totalApplied: item.totalApplied ?? 0,
            totalApproved: item.totalApproved ?? 0,
            totalHold: item.totalHold ?? 0,
            totalRejected: item.totalRejected ?? 0,
            totalRecruiters: item.totalRecruiters ?? 0
        }));

        // Get training tracker breakdown
        const trainingTrackerAggregation = await TrainingApplicationModel.aggregate<{
            _id: mongoose.Types.ObjectId;
            trainingTitle?: string;
            trainingStatus?: string;
            companyId?: mongoose.Types.ObjectId;
            companyName?: string;
            totalApplied: number;
            totalApproved: number;
            totalHold: number;
            totalRejected: number;
            totalTrainers: number;
        }>([
            {
                $match: {
                    isActive: true
                }
            },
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
                $lookup: {
                    from: 'corporates',
                    localField: 'training.postedBy',
                    foreignField: '_id',
                    as: 'corporate'
                }
            },
            { $unwind: { path: '$corporate', preserveNullAndEmptyArrays: true } },
            {
                $group: {
                    _id: '$trainingId',
                    trainingTitle: { $first: '$training.title' },
                    trainingStatus: { $first: '$training.status' },
                    companyId: { $first: '$training.postedBy' },
                    companyName: { $first: '$corporate.basicInformation.companyName' },
                    totalApplied: { $sum: 1 },
                    totalApproved: {
                        $sum: {
                            $cond: [{ $eq: ['$status', TrainingApplicationStatus.APPROVED] }, 1, 0]
                        }
                    },
                    totalHold: {
                        $sum: {
                            $cond: [{ $eq: ['$status', TrainingApplicationStatus.HOLD] }, 1, 0]
                        }
                    },
                    totalRejected: {
                        $sum: {
                            $cond: [{ $eq: ['$status', TrainingApplicationStatus.REJECTED] }, 1, 0]
                        }
                    },
                    trainers: {
                        $addToSet: '$applicantId'
                    }
                }
            },
            {
                $project: {
                    _id: 1,
                    trainingTitle: 1,
                    trainingStatus: 1,
                    companyId: 1,
                    companyName: 1,
                    totalApplied: 1,
                    totalApproved: 1,
                    totalHold: 1,
                    totalRejected: 1,
                    totalTrainers: {
                        $size: {
                            $filter: {
                                input: '$trainers',
                                as: 'trainer',
                                cond: { $ne: ['$$trainer', null] }
                            }
                        }
                    }
                }
            },
            { $sort: { totalApplied: -1 } }
        ]);

        const trainingTracker: TrainingTrackerRow[] = trainingTrackerAggregation.map((item) => ({
            trainingId: item._id?.toString() ?? '',
            trainingTitle: item.trainingTitle ?? null,
            companyId: item.companyId?.toString() ?? null,
            companyName: item.companyName ?? null,
            trainingStatus: item.trainingStatus ?? null,
            totalApplied: item.totalApplied ?? 0,
            totalApproved: item.totalApproved ?? 0,
            totalHold: item.totalHold ?? 0,
            totalRejected: item.totalRejected ?? 0,
            totalTrainers: item.totalTrainers ?? 0
        }));

        res.status(ResponseCode.SUCCESS).json({
            status: true,
            data: {
                totals,
                jobTracker,
                trainingTracker
            },
            message: 'Admin dashboard fetched successfully'
        });
    } catch (error) {
        dbError(error, res);
    }
};

const AdminDashboardController = {
    getDashboardOverview
};

export default AdminDashboardController;


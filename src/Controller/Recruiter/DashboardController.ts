import { Request, Response } from 'express';
import mongoose from 'mongoose';
import JobApplicationModel, { JobApplicationStatus } from '../../Model/JobApplication';
import JobSeekerModel from '../../Model/JobSeeker';
import { Res } from '../../Lib/DataTypes/Common';
import { ResponseCode } from '../../Lib/Utils/ResponseCode';
import { dbError } from '../../Lib/Utils/ErrorHandler';

interface RecruiterDashboardTotals {
    submitted: number;
    selected: number;
    offered: number;
    joined: number;
    hold: number;
}

interface RecruiterTopHiringCompanyRow {
    jobId: string;
    jobTitle: string | null;
    companyName: string | null;
    submitted: number;
    selected: number;
    offered: number;
    joined: number;
    hold: number;
    status: string | null;
}

interface RecruiterDashboardResponse {
    totals: RecruiterDashboardTotals;
    topHiringCompanies: RecruiterTopHiringCompanyRow[];
    dateFilter?: {
        startDate?: string;
        endDate?: string;
    };
}

const SELECTED_STATUSES: JobApplicationStatus[] = [
    JobApplicationStatus.APPROVED,
    JobApplicationStatus.SHORTLISTED,
    JobApplicationStatus.INTERVIEW_SCHEDULED,
    JobApplicationStatus.INTERVIEW_COMPLETED
];

const TOP_HIRING_COMPANIES_LIMIT = 50;

const getDashboardOverview = async (
    req: Request,
    res: Response<Res<RecruiterDashboardResponse>>
): Promise<void> => {
    try {
        console.log("getDashboardOverview");
        console.log(req.User);
        const recruiterId = req.User?._id;

        if (!recruiterId) {
            res.status(ResponseCode.AUTH_ERROR).json({
                status: false,
                message: 'Recruiter not authenticated'
            });
            return;
        }

        const recruiterObjectId = new mongoose.Types.ObjectId(recruiterId);
        const { startDate, endDate } = req.query as { startDate?: string; endDate?: string };
        const limitParam = Number.parseInt((req.query.limit as string) || '', 50);
        const topLimit =
            Number.isFinite(limitParam) && limitParam > 0
                ? Math.min(limitParam, TOP_HIRING_COMPANIES_LIMIT)
                : TOP_HIRING_COMPANIES_LIMIT;

        const recruiterCandidateIds = await JobSeekerModel.find({ addedBy: recruiterObjectId })
            .distinct('_id')
            .then((ids) => ids.map((id) => new mongoose.Types.ObjectId(id)))
            .catch(() => []);

        const matchStage: Record<string, unknown> = {
            isActive: true,
            $or: [
                { appliedBy: recruiterObjectId }
                // ...(recruiterCandidateIds.length > 0
                //     ? [{ applicantId: { $in: recruiterCandidateIds } }]
                //     : [])
            ]
        };

        if ((matchStage.$or as unknown[])?.length === 1) {
            delete matchStage.$or;
            matchStage.appliedBy = recruiterObjectId;
        }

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

        if (startDateObj || endDateObj) {
            matchStage.applicationDate = {};
            if (startDateObj) {
                (matchStage.applicationDate as Record<string, Date>).$gte = startDateObj;
            }
            if (endDateObj) {
                (matchStage.applicationDate as Record<string, Date>).$lte = endDateObj;
            }
        }

        const statusBreakdown = await JobApplicationModel.aggregate<{
            _id: JobApplicationStatus;
            count: number;
        }>([
            { $match: matchStage },
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 }
                }
            }
        ]);

        const statusMap = statusBreakdown.reduce<Record<string, number>>((acc, item) => {
            if (item?._id) {
                acc[item._id] = item.count;
            }
            return acc;
        }, {});

        const totals: RecruiterDashboardTotals = {
            submitted: statusBreakdown.reduce((sum, item) => sum + item.count, 0),
            selected: SELECTED_STATUSES.reduce(
                (sum, status) => sum + (statusMap[status] ?? 0),
                0
            ),
            offered: statusMap[JobApplicationStatus.OFFERED] ?? 0,
            joined: statusMap[JobApplicationStatus.ACCEPTED] ?? 0,
            hold: statusMap[JobApplicationStatus.HOLD] ?? 0
        };

        const topHiringCompaniesAggregation = await JobApplicationModel.aggregate<{
            _id: mongoose.Types.ObjectId;
            jobTitle?: string;
            jobStatus?: string;
            companyName?: string;
            submitted: number;
            selected: number;
            offered: number;
            joined: number;
            hold: number;
        }>([
            { $match: matchStage },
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
                    companyName: { $first: '$corporate.basicInformation.companyName' },
                    submitted: { $sum: 1 },
                    selected: {
                        $sum: {
                            $cond: [{ $in: ['$status', SELECTED_STATUSES] }, 1, 0]
                        }
                    },
                    offered: {
                        $sum: {
                            $cond: [{ $eq: ['$status', JobApplicationStatus.OFFERED] }, 1, 0]
                        }
                    },
                    joined: {
                        $sum: {
                            $cond: [{ $eq: ['$status', JobApplicationStatus.ACCEPTED] }, 1, 0]
                        }
                    },
                    hold: {
                        $sum: {
                            $cond: [{ $eq: ['$status', JobApplicationStatus.HOLD] }, 1, 0]
                        }
                    }
                }
            },
            { $sort: { submitted: -1, selected: -1 } },
            { $limit: topLimit }
        ]);

        const topHiringCompanies: RecruiterTopHiringCompanyRow[] = topHiringCompaniesAggregation.map(
            (item) => ({
                jobId: item._id?.toString() ?? '',
                jobTitle: item.jobTitle ?? null,
                companyName: item.companyName ?? null,
                submitted: item.submitted ?? 0,
                selected: item.selected ?? 0,
                offered: item.offered ?? 0,
                joined: item.joined ?? 0,
                hold: item.hold ?? 0,
                status: item.jobStatus ?? null
            })
        );

        res.status(ResponseCode.SUCCESS).json({
            status: true,
            data: {
                totals,
                topHiringCompanies,
                dateFilter: {
                    startDate: startDateObj?.toISOString(),
                    endDate: endDateObj?.toISOString()
                }
            },
            message: 'Recruiter dashboard fetched successfully'
        });
    } catch (error) {
        dbError(error, res);
    }
};

const RecruiterDashboardController = {
    getDashboardOverview
};

export default RecruiterDashboardController;


import { Request, Response } from 'express';
import mongoose from 'mongoose';
import JobApplicationModel from '../../Model/JobApplication';
import TrainingApplicationModel from '../../Model/TrainingApplication';
import JobModel from '../../Model/Job';
import TrainingModel from '../../Model/Training';
import { Res } from '../../Lib/DataTypes/Common';
import { ResponseCode } from '../../Lib/Utils/ResponseCode';
import { dbError } from '../../Lib/Utils/ErrorHandler';

// Get all job applications for corporate's jobs
const getAllJobApplications = async (
    req: Request,
    res: Response<Res<any>>
): Promise<void> => {
    try {
        const corporateId = req.User?._id;
        const page = parseInt((req.query.page as any) || '1');
        const limit = parseInt((req.query.limit as any) || '20');
        const skip = (page - 1) * limit;

        // Get all jobs posted by this corporate
        const jobs = await JobModel.find({ postedBy: new mongoose.Types.ObjectId(corporateId) }).select('_id');
        const jobIds = jobs.map(j => j._id);

        if (jobIds.length === 0) {
            res.status(ResponseCode.SUCCESS).json({
                status: true,
                message: 'No jobs found for this corporate',
                data: {
                    applications: [],
                    pagination: {
                        currentPage: page,
                        totalPages: 0,
                        totalApplications: 0,
                        hasNextPage: false,
                        hasPrevPage: false,
                        limit
                    }
                }
            });
            return;
        }

        // Build filter
        const filter: any = {
            jobId: { $in: jobIds },
            isActive: true
        };

        // ✅ Filter by corporate review status
        // Query Parameters:
        // - isCorporateApproved=true: Show only approved applications
        // - isCorporateApproved=false: Show all reviewed applications (approved, rejected, hold, etc.)
        // - corporateReviewStatus=all: Show all reviewed applications
        // - corporateReviewStatus=approved: Show only approved applications
        // - corporateReviewStatus=rejected: Show only rejected applications
        // - corporateReviewStatus=hold: Show only hold applications
        // - corporateReviewStatus=pending: Show only pending review applications
        if (req.query.isCorporateApproved !== undefined) {
            const isCorporateApproved = String(req.query.isCorporateApproved) === 'true';
            if (isCorporateApproved) {
                // Applications that corporate has reviewed and approved
                filter['corporateReview.status'] = 'approved';
            } else {
                // Applications that corporate has reviewed (any status) - this includes all candidates whose status was updated
                filter.corporateReview = { $exists: true };
            }
        } else if (req.query.corporateReviewStatus !== undefined) {
            // New parameter to filter by specific corporate review status
            const reviewStatus = req.query.corporateReviewStatus as string;
            if (reviewStatus === 'all') {
                // Show all applications that have been reviewed by corporate (any status)
                filter.corporateReview = { $exists: true };
            } else if (reviewStatus === 'approved') {
                // Show only approved applications
                filter['corporateReview.status'] = 'approved';
            } else if (reviewStatus === 'rejected') {
                // Show only rejected applications
                filter['corporateReview.status'] = 'rejected';
            } else if (reviewStatus === 'hold') {
                // Show only hold applications
                filter['corporateReview.status'] = 'hold';
            } else if (reviewStatus === 'pending') {
                // Show only pending review applications
                filter['corporateReview.status'] = 'pending';
            } else {
                // Show applications with specific status
                filter['corporateReview.status'] = reviewStatus;
            }
        } else {
            // Default: return all applications that have been reviewed by corporate (any status)
            filter.corporateReview = { $exists: true };
        }

        // Additional filters
        if (req.query.search) {
            filter.$and = filter.$and || [];
            filter.$and.push({
                $or: [
                    { 'applicant.name': { $regex: req.query.search, $options: 'i' } },
                    { 'applicant.email': { $regex: req.query.search, $options: 'i' } }
                ]
            });
        }

        // Get applications
        const applications = await JobApplicationModel.find(filter)
            .populate('jobId', 'jobTitle jobType workingHours workingDays officeLocation city state pincode modeOfWork experienceLevel genderPreference minimumEducation englishLevel regionalLanguageRequired preferredAgeRange twoWheelerMandatory jobDescription isWalkInInterview walkInDate walkInTime walkInAddress spocName spocNumber salaryRange salaryType status postedBy createdAt updatedAt')
            .populate('applicantId', 'name email phone profilePicture')
            .sort({ applicationDate: -1 })
            .skip(skip)
            .limit(limit);

        const total = await JobApplicationModel.countDocuments(filter);

        // Format applications
        const formattedApplications = applications.map(app => {
            const job = app.jobId as any;
            const applicant = app.applicantId as any;

            return {
                _id: app._id.toString(),
                // Job Details
                job: {
                    _id: job?._id?.toString() || '',
                    jobTitle: job?.jobTitle || 'N/A',
                    jobType: job?.jobType || 'N/A',
                    workingHours: job?.workingHours || 'N/A',
                    workingDays: job?.workingDays || 'N/A',
                    officeLocation: job?.officeLocation || 'N/A',
                    city: job?.city || 'N/A',
                    state: job?.state || 'N/A',
                    pincode: job?.pincode || 'N/A',
                    modeOfWork: job?.modeOfWork || 'N/A',
                    experienceLevel: job?.experienceLevel || 'N/A',
                    genderPreference: job?.genderPreference || 'N/A',
                    minimumEducation: job?.minimumEducation || 'N/A',
                    englishLevel: job?.englishLevel || 'N/A',
                    regionalLanguageRequired: job?.regionalLanguageRequired || false,
                    preferredAgeRange: job?.preferredAgeRange || 'N/A',
                    twoWheelerMandatory: job?.twoWheelerMandatory || false,
                    jobDescription: job?.jobDescription || 'N/A',
                    isWalkInInterview: job?.isWalkInInterview || false,
                    walkInDate: job?.walkInDate || null,
                    walkInTime: job?.walkInTime || 'N/A',
                    walkInAddress: job?.walkInAddress || 'N/A',
                    spocName: job?.spocName || 'N/A',
                    spocNumber: job?.spocNumber || 'N/A',
                    salaryRange: job?.salaryRange || null,
                    salaryType: job?.salaryType || 'N/A',
                    status: job?.status || 'N/A',
                    postedBy: job?.postedBy?.toString() || '',
                    createdAt: job?.createdAt?.toISOString() || null,
                    updatedAt: job?.updatedAt?.toISOString() || null
                },
                // Applicant Details
                applicant: {
                    _id: applicant?._id?.toString() || '',
                    name: applicant?.name || 'N/A',
                    email: applicant?.email || 'N/A',
                    phone: applicant?.phone || 'N/A',
                    profilePicture: applicant?.profilePicture || ''
                },
                // Application Details
                application: {
                    _id: app._id.toString(),
                    coverLetter: app.coverLetter,
                    resume: app.resume,
                    expectedSalary: app.expectedSalary,
                    applicationDate: app.applicationDate?.toISOString(),
                    status: app.status,
                    corporateReview: app.corporateReview ? {
                        reviewedBy: app.corporateReview.reviewedBy?.toString(),
                        reviewedAt: app.corporateReview.reviewedAt?.toISOString(),
                        status: app.corporateReview.status,
                        notes: app.corporateReview.notes,
                        feedback: app.corporateReview.feedback
                    } : null
                }
            };
        });

        const totalPages = Math.ceil(total / limit);

        res.status(ResponseCode.SUCCESS).json({
            status: true,
            message: 'Job applications retrieved successfully',
            data: {
                applications: formattedApplications,
                pagination: {
                    currentPage: page,
                    totalPages,
                    totalApplications: total,
                    hasNextPage: page < totalPages,
                    hasPrevPage: page > 1,
                    limit
                }
            }
        });
    } catch (error) {
        console.error('Error in getAllJobApplications:', error);
        dbError(error, res);
    }
};

// Get all training applications for corporate's trainings
const getAllTrainingApplications = async (
    req: Request,
    res: Response<Res<any>>
): Promise<void> => {
    try {
        const corporateId = req.User?._id;
        const page = parseInt((req.query.page as any) || '1');
        const limit = parseInt((req.query.limit as any) || '20');
        const skip = (page - 1) * limit;

        // Get all trainings posted by this corporate
        const trainings = await TrainingModel.find({ postedBy: new mongoose.Types.ObjectId(corporateId) }).select('_id');
        const trainingIds = trainings.map(t => t._id);

        if (trainingIds.length === 0) {
            res.status(ResponseCode.SUCCESS).json({
                status: true,
                message: 'No trainings found for this corporate',
                data: {
                    applications: [],
                    pagination: {
                        currentPage: page,
                        totalPages: 0,
                        totalApplications: 0,
                        hasNextPage: false,
                        hasPrevPage: false,
                        limit
                    }
                }
            });
            return;
        }

        // Build filter
        const filter: any = {
            trainingId: { $in: trainingIds },
            isActive: true,
            status: 'approved' // Default: only admin-approved applications
        };

        // ✅ Filter by corporate review status
        // Query Parameters:
        // - isCorporateApproved=true: Show only approved applications
        // - isCorporateApproved=false: Show all reviewed applications (approved, rejected, hold, etc.)
        // - corporateReviewStatus=all: Show all reviewed applications
        // - corporateReviewStatus=approved: Show only approved applications
        // - corporateReviewStatus=rejected: Show only rejected applications
        // - corporateReviewStatus=hold: Show only hold applications
        // - corporateReviewStatus=pending: Show only pending review applications
        if (req.query.isCorporateApproved !== undefined) {
            const isCorporateApproved = String(req.query.isCorporateApproved) === 'true';
            if (isCorporateApproved) {
                // Applications that corporate has reviewed and approved
                filter['corporateReview.status'] = 'approved';
            } else {
                // Applications that corporate has reviewed (any status) - this includes all candidates whose status was updated
                filter.corporateReview = { $exists: true };
            }
        } else if (req.query.corporateReviewStatus !== undefined) {
            // New parameter to filter by specific corporate review status
            const reviewStatus = req.query.corporateReviewStatus as string;
            if (reviewStatus === 'all') {
                // Show all applications that have been reviewed by corporate (any status)
                filter.corporateReview = { $exists: true };
            } else if (reviewStatus === 'approved') {
                // Show only approved applications
                filter['corporateReview.status'] = 'approved';
            } else if (reviewStatus === 'rejected') {
                // Show only rejected applications
                filter['corporateReview.status'] = 'rejected';
            } else if (reviewStatus === 'hold') {
                // Show only hold applications
                filter['corporateReview.status'] = 'hold';
            } else if (reviewStatus === 'pending') {
                // Show only pending review applications
                filter['corporateReview.status'] = 'pending';
            } else {
                // Show applications with specific status
                filter['corporateReview.status'] = reviewStatus;
            }
        } else {
            // Default: return all applications that have been reviewed by corporate (any status)
            filter.corporateReview = { $exists: true };
        }

        // Get applications
        const applications = await TrainingApplicationModel.find(filter)
            .populate('trainingId', 'title description duration startDate endDate location modeOfTraining maxParticipants prerequisites skillsCovered trainerId status postedBy createdAt updatedAt')
            .populate('applicantId', 'name email phoneNumber profileImage')
            .sort({ applicationDate: -1 })
            .skip(skip)
            .limit(limit);

        const total = await TrainingApplicationModel.countDocuments(filter);

        // Format applications
        const formattedApplications = applications.map(app => {
            const training = app.trainingId as any;
            const applicant = app.applicantId as any;

            return {
                _id: app._id.toString(),
                // Training Details
                training: {
                    _id: training?._id?.toString() || '',
                    title: training?.title || 'N/A',
                    description: training?.description || 'N/A',
                    duration: training?.duration || 'N/A',
                    startDate: training?.startDate?.toISOString() || null,
                    endDate: training?.endDate?.toISOString() || null,
                    location: training?.location || 'N/A',
                    modeOfTraining: training?.modeOfTraining || 'N/A',
                    maxParticipants: training?.maxParticipants || 0,
                    prerequisites: training?.prerequisites || [],
                    skillsCovered: training?.skillsCovered || [],
                    trainerId: training?.trainerId?.toString() || '',
                    status: training?.status || 'N/A',
                    postedBy: training?.postedBy?.toString() || '',
                    createdAt: training?.createdAt?.toISOString() || null,
                    updatedAt: training?.updatedAt?.toISOString() || null
                },
                // Applicant Details
                applicant: {
                    _id: applicant?._id?.toString() || '',
                    name: applicant?.name || 'N/A',
                    email: applicant?.email || 'N/A',
                    phoneNumber: applicant?.phoneNumber || 'N/A',
                    profileImage: applicant?.profileImage || ''
                },
                // Application Details
                application: {
                    _id: app._id.toString(),
                    motivationLetter: app.motivationLetter,
                    resume: app.resume,
                    teachingExperience: app.teachingExperience,
                    applicationDate: app.applicationDate?.toISOString(),
                    status: app.status,
                    corporateReview: app.corporateReview ? {
                        reviewedBy: app.corporateReview.reviewedBy?.toString(),
                        reviewedAt: app.corporateReview.reviewedAt?.toISOString(),
                        status: app.corporateReview.status,
                        notes: app.corporateReview.notes,
                        feedback: app.corporateReview.feedback
                    } : null
                }
            };
        });

        const totalPages = Math.ceil(total / limit);

        res.status(ResponseCode.SUCCESS).json({
            status: true,
            message: 'Training applications retrieved successfully',
            data: {
                applications: formattedApplications,
                pagination: {
                    currentPage: page,
                    totalPages,
                    totalApplications: total,
                    hasNextPage: page < totalPages,
                    hasPrevPage: page > 1,
                    limit
                }
            }
        });
    } catch (error) {
        console.error('Error in getAllTrainingApplications:', error);
        dbError(error, res);
    }
};

export default {
    getAllJobApplications,
    getAllTrainingApplications
};


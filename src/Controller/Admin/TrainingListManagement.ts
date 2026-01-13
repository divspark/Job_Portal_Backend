import { Request, Response } from 'express';
import mongoose from 'mongoose';
import TrainingModel from '../../Model/Training';
import CorporateModel from '../../Model/Corporate';
import TrainingApplicationModel from '../../Model/TrainingApplication';
import { Res } from '../../Lib/DataTypes/Common';
import { ResponseCode } from '../../Lib/Utils/ResponseCode';
import { dbError } from '../../Lib/Utils/ErrorHandler';
import DropdownModel from '../../Model/Dropdown';


const populateLanguagesFluent = async (languagesFluent: any[]): Promise<string[]> => {
    if (!languagesFluent || languagesFluent.length === 0) {
        return [];
    }

    try {
        const languageDropdown = await DropdownModel.findOne({
            dropdownId: 'languages',
            isActive: true
        });

        if (!languageDropdown) {
            return languagesFluent.map((id: any) => id?.toString?.() || String(id));
        }

        return languagesFluent.map((id: any) => {
            const languageValue = languageDropdown.values.find((v: any) =>
                v?._id && v._id.toString() === id?.toString?.()
            );

            return languageValue || id?.toString?.() || String(id);
        });
    } catch (error) {
        console.error('Error populating languages fluent:', error);
        return languagesFluent.map((id: any) => id?.toString?.() || String(id));
    }
};

// Get all trainings with filters and pagination
const getAllTrainings = (
    req: Request,
    res: Response<Res<any>>
): void => {
    try {
        const {
            page = 1,
            limit = 10,
            status,
            search,
            sortBy = 'createdAt',
            sortOrder = 'desc',
            trainingMode,
            minimumExperience,
            subjectMatterExpertise,
            travelRequired,
            studyMaterialsProvided,
            demoSessionBeforeConfirming
        } = req.query;

        // Build filter object
        const filter: any = {};

        // Handle status as either single value or array
        if (status) {
            if (Array.isArray(status)) {
                filter.status = { $in: status };
            } else {
                filter.status = status;
            }
        }

        if (trainingMode) {
            filter.trainingMode = trainingMode;
        }

        if (minimumExperience) {
            filter.minimumExperience = minimumExperience;
        }

        if (subjectMatterExpertise) {
            filter.subjectMatterExpertise = new RegExp(subjectMatterExpertise as string, 'i');
        }

        if (travelRequired !== undefined) {
            filter.travelRequired = travelRequired === 'true';
        }

        if (studyMaterialsProvided !== undefined) {
            filter.studyMaterialsProvided = studyMaterialsProvided === 'true';
        }

        if (demoSessionBeforeConfirming !== undefined) {
            filter.demoSessionBeforeConfirming = demoSessionBeforeConfirming === 'true';
        }

        // Build search filter
        if (search) {
            filter.$or = [
                { title: new RegExp(search as string, 'i') },
                { description: new RegExp(search as string, 'i') },
                { subjectMatterExpertise: new RegExp(search as string, 'i') },
                { qualificationsRequired: new RegExp(search as string, 'i') }
            ];
        }

        // Build sort object
        const sort: any = {};
        sort[sortBy as string] = sortOrder === 'asc' ? 1 : -1;

        // Calculate pagination
        const pageNum = parseInt(page as string);
        const limitNum = parseInt(limit as string);
        const skip = (pageNum - 1) * limitNum;

        // Execute query with population
        TrainingModel.find(filter)
            .populate('postedBy')
            .populate('skills', 'name category')
            .sort(sort)
            .skip(skip)
            .limit(limitNum)
            .then(async (trainings) => {
                // Get total count for pagination
                const totalTrainings = await TrainingModel.countDocuments(filter);
                const totalPages = Math.ceil(totalTrainings / limitNum);

                // Get statistics
                const stats = await TrainingModel.aggregate([
                    { $match: filter },
                    {
                        $group: {
                            _id: null,
                            totalTrainings: { $sum: 1 },
                            activeTrainings: {
                                $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] }
                            },
                            inactiveTrainings: {
                                $sum: { $cond: [{ $eq: ['$status', 'inactive'] }, 1, 0] }
                            },
                            closedTrainings: {
                                $sum: { $cond: [{ $eq: ['$status', 'closed'] }, 1, 0] }
                            },
                            pendingTrainings: {
                                $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
                            },
                            travelRequiredTrainings: {
                                $sum: { $cond: ['$travelRequired', 1, 0] }
                            },
                            materialsProvidedTrainings: {
                                $sum: { $cond: ['$studyMaterialsProvided', 1, 0] }
                            },
                            demoSessionTrainings: {
                                $sum: { $cond: ['$demoSessionBeforeConfirming', 1, 0] }
                            }
                        }
                    }
                ]);

                // Get application counts for all trainings
                const trainingIds = trainings.map((training: any) => training._id);
                const applicationCounts = await TrainingApplicationModel.aggregate([
                    { 
                        $match: { 
                            trainingId: { $in: trainingIds },
                            isActive: true 
                        } 
                    },
                    {
                        $group: {
                            _id: '$trainingId',
                            totalApplications: { $sum: 1 },
                            pending: {
                                $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
                            },
                            shortlisted: {
                                $sum: { $cond: [{ $eq: ['$status', 'shortlisted'] }, 1, 0] }
                            },
                            selected: {
                                $sum: { $cond: [{ $eq: ['$status', 'selected'] }, 1, 0] }
                            },
                            rejected: {
                                $sum: { $cond: [{ $eq: ['$status', 'rejected'] }, 1, 0] }
                            },
                            hold: {
                                $sum: { $cond: [{ $eq: ['$status', 'hold'] }, 1, 0] }
                            }
                        }
                    }
                ]);

                // Create a map for quick lookup
                const applicationCountMap = new Map();
                applicationCounts.forEach((count: any) => {
                    applicationCountMap.set(count._id.toString(), count);
                });

                // Format trainings with complete corporate information and application counts
                const formattedTrainings = trainings.map((training: any) => {
                    const corporate = training.postedBy;
                    const appCounts = applicationCountMap.get(training._id.toString()) || {
                        totalApplications: 0,
                        pending: 0,
                        shortlisted: 0,
                        selected: 0,
                        rejected: 0,
                        hold: 0
                    };

                    return {
                        _id: training._id,
                        title: training.title,
                        description: training.description,
                        skills: training.skills,
                        trainingMode: training.trainingMode,
                        sessionFrequency: training.sessionFrequency,
                        totalDurationDays: training.totalDurationDays,
                        hoursPerDay: training.hoursPerDay,
                        minimumExperience: training.minimumExperience,
                        subjectMatterExpertise: training.subjectMatterExpertise,
                        qualificationsRequired: training.qualificationsRequired,
                        certificationUpload: training.certificationUpload,
                        sessionsExpected: training.sessionsExpected,
                        certificationUploadRequired: training.certificationUploadRequired,
                        travelRequired: training.travelRequired,
                        languagesFluent: training.languagesFluent,
                        participantsPerBatch: training.participantsPerBatch,
                        studyMaterialsProvided: training.studyMaterialsProvided,
                        demoSessionBeforeConfirming: training.demoSessionBeforeConfirming,
                        recommendationsFromPastClients: training.recommendationsFromPastClients,
                        budgetPerSession: training.budgetPerSession,
                        status: training.status,
                        createdAt: training.createdAt,
                        updatedAt: training.updatedAt,
                        // Corporate information (properly formatted)
                        postedBy: corporate ? {
                            _id: corporate._id,
                            companyName: corporate.basicInformation?.companyName || 'N/A',
                            companyEmail: corporate.basicInformation?.companyEmail || '',
                            companyLogo: corporate.basicInformation?.companyLogo || '',
                            companyContactNumber: corporate.basicInformation?.companyContactNumber || null,
                            companyType: corporate.basicInformation?.companyType || '',
                            websiteURL: corporate.basicInformation?.websiteURL || '',
                            spocName: corporate.spocInformation?.fullName || 'N/A',
                            spocEmail: corporate.spocInformation?.email || '',
                            spocContact: corporate.spocInformation?.contactNumber || null,
                            city: corporate.city || '',
                            state: corporate.state || '',
                            industryType: corporate.industryType || '',
                            status: corporate.status || 'pending',
                            isVerified: corporate.isVerified || false
                        } : null,
                        // Application/Candidate statistics
                        applicationStats: {
                            total: appCounts.totalApplications,
                            pending: appCounts.pending,
                            shortlisted: appCounts.shortlisted,
                            selected: appCounts.selected,
                            rejected: appCounts.rejected,
                            hold: appCounts.hold
                        }
                    };
                });

                res.status(ResponseCode.SUCCESS).json({
                    status: true,
                    message: 'Trainings retrieved successfully',
                    data: {
                        trainings: formattedTrainings,
                        pagination: {
                            currentPage: pageNum,
                            totalPages,
                            totalTrainings,
                            limit: limitNum,
                            hasNextPage: pageNum < totalPages,
                            hasPrevPage: pageNum > 1
                        },
                        statistics: stats[0] || {
                            totalTrainings: 0,
                            activeTrainings: 0,
                            inactiveTrainings: 0,
                            closedTrainings: 0,
                            pendingTrainings: 0,
                            travelRequiredTrainings: 0,
                            materialsProvidedTrainings: 0,
                            demoSessionTrainings: 0
                        }
                    }
                });
            })
            .catch((error: any) => dbError(error, res));
    } catch (error: any) {
        res.status(ResponseCode.SERVER_ERROR).json({
            status: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Get training details by ID
const getTrainingDetails = (
    req: Request,
    res: Response<Res<any>>
): void => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            res.status(ResponseCode.BAD_REQUEST).json({
                status: false,
                message: 'Invalid training ID'
            });
            return;
        }

        TrainingModel.findById(id)
            .populate('postedBy')
            .populate('skills', 'name category description')
            .then(async (training: any) => {
                if (!training) {
                    res.status(ResponseCode.NOT_FOUND_ERROR).json({
                        status: false,
                        message: 'Training not found'
                    });
                    return;
                }

                // Get application counts for this training
                const applicationCounts = await TrainingApplicationModel.aggregate([
                    { 
                        $match: { 
                            trainingId: new mongoose.Types.ObjectId(id),
                            isActive: true 
                        } 
                    },
                    {
                        $group: {
                            _id: null,
                            totalApplications: { $sum: 1 },
                            pending: {
                                $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
                            },
                            shortlisted: {
                                $sum: { $cond: [{ $eq: ['$status', 'shortlisted'] }, 1, 0] }
                            },
                            selected: {
                                $sum: { $cond: [{ $eq: ['$status', 'selected'] }, 1, 0] }
                            },
                            rejected: {
                                $sum: { $cond: [{ $eq: ['$status', 'rejected'] }, 1, 0] }
                            },
                            hold: {
                                $sum: { $cond: [{ $eq: ['$status', 'hold'] }, 1, 0] }
                            }
                        }
                    }
                ]);

                const appCounts = applicationCounts[0] || {
                    totalApplications: 0,
                    pending: 0,
                    shortlisted: 0,
                    selected: 0,
                    rejected: 0,
                    hold: 0
                };

                // Format training with complete corporate information
                const corporate = training.postedBy;
                const formattedTraining = {
                    _id: training._id,
                    title: training.title,
                    description: training.description,
                    skills: training.skills,
                    trainingMode: training.trainingMode,
                    sessionFrequency: training.sessionFrequency,
                    totalDurationDays: training.totalDurationDays,
                    hoursPerDay: training.hoursPerDay,
                    minimumExperience: training.minimumExperience,
                    subjectMatterExpertise: training.subjectMatterExpertise,
                    qualificationsRequired: training.qualificationsRequired,
                    certificationUpload: training.certificationUpload,
                    sessionsExpected: training.sessionsExpected,
                    certificationUploadRequired: training.certificationUploadRequired,
                    travelRequired: training.travelRequired,
                    languagesFluent: await populateLanguagesFluent(training.languagesFluent),
                    participantsPerBatch: training.participantsPerBatch,
                    studyMaterialsProvided: training.studyMaterialsProvided,
                    demoSessionBeforeConfirming: training.demoSessionBeforeConfirming,
                    recommendationsFromPastClients: training.recommendationsFromPastClients,
                    budgetPerSession: training.budgetPerSession,
                    status: training.status,
                    createdAt: training.createdAt,
                    updatedAt: training.updatedAt,
                    // Complete corporate information
                    postedBy: corporate ? {
                        _id: corporate._id,
                        companyName: corporate.basicInformation?.companyName || 'N/A',
                        companyDescription: corporate.basicInformation?.companyDescription || 'NA',
                        companyEmail: corporate.basicInformation?.companyEmail || '',
                        companyLogo: corporate.basicInformation?.companyLogo || '',
                        companyContactNumber: corporate.basicInformation?.companyContactNumber || null,
                        companyType: corporate.basicInformation?.companyType || '',
                        websiteURL: corporate.basicInformation?.websiteURL || '',
                        spocName: corporate.spocInformation?.fullName || 'N/A',
                        spocEmail: corporate.spocInformation?.email || '',
                        spocContact: corporate.spocInformation?.contactNumber || null,
                        currentAddress: corporate.currentAddress || '',
                        city: corporate.city || '',
                        state: corporate.state || '',
                        pincode: corporate.pincode || '',
                        industryType: corporate.industryType || '',
                        status: corporate.status || 'pending',
                        isVerified: corporate.isVerified || false,
                        signupProgress: corporate.signupProgress || 0
                    } : null,
                    // Application/Candidate statistics
                    applicationStats: {
                        total: appCounts.totalApplications,
                        pending: appCounts.pending,
                        shortlisted: appCounts.shortlisted,
                        selected: appCounts.selected,
                        rejected: appCounts.rejected,
                        hold: appCounts.hold
                    }
                };

                res.status(ResponseCode.SUCCESS).json({
                    status: true,
                    message: 'Training details retrieved successfully',
                    data: {
                        training: formattedTraining
                    }
                });
            })
            .catch((error: any) => dbError(error, res));
    } catch (error: any) {
        res.status(ResponseCode.SERVER_ERROR).json({
            status: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Get trainings by corporate
const getTrainingsByCorporate = (
    req: Request,
    res: Response<Res<any>>
): void => {
    try {
        const { corporateId } = req.params;
        const {
            page = 1,
            limit = 10,
            status,
            search,
            sortBy = 'createdAt',
            sortOrder = 'desc'
        } = req.query;

        if (!mongoose.Types.ObjectId.isValid(corporateId)) {
            res.status(ResponseCode.BAD_REQUEST).json({
                status: false,
                message: 'Invalid corporate ID'
            });
            return;
        }

        // Build filter object
        const filter: any = {
            postedBy: corporateId
        };

        if (status) {
            filter.status = status;
        }

        if (search) {
            filter.$or = [
                { title: new RegExp(search as string, 'i') },
                { description: new RegExp(search as string, 'i') },
                { subjectMatterExpertise: new RegExp(search as string, 'i') }
            ];
        }

        // Build sort object
        const sort: any = {};
        sort[sortBy as string] = sortOrder === 'asc' ? 1 : -1;

        // Calculate pagination
        const pageNum = parseInt(page as string);
        const limitNum = parseInt(limit as string);
        const skip = (pageNum - 1) * limitNum;

        // Execute query
        TrainingModel.find(filter)
            .populate('skills', 'name category')
            .sort(sort)
            .skip(skip)
            .limit(limitNum)
            .then(async (trainings) => {
                const totalTrainings = await TrainingModel.countDocuments(filter);
                const totalPages = Math.ceil(totalTrainings / limitNum);

                res.status(ResponseCode.SUCCESS).json({
                    status: true,
                    message: 'Corporate trainings retrieved successfully',
                    data: {
                        trainings,
                        pagination: {
                            currentPage: pageNum,
                            totalPages,
                            totalTrainings,
                            limit: limitNum,
                            hasNextPage: pageNum < totalPages,
                            hasPrevPage: pageNum > 1
                        }
                    }
                });
            })
            .catch((error: any) => dbError(error, res));
    } catch (error: any) {
        res.status(ResponseCode.SERVER_ERROR).json({
            status: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Get training statistics
const getTrainingStatistics = (
    req: Request,
    res: Response<Res<any>>
): void => {
    try {
        TrainingModel.aggregate([
            {
                $group: {
                    _id: null,
                    totalTrainings: { $sum: 1 },
                    activeTrainings: {
                        $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] }
                    },
                    inactiveTrainings: {
                        $sum: { $cond: [{ $eq: ['$status', 'inactive'] }, 1, 0] }
                    },
                    closedTrainings: {
                        $sum: { $cond: [{ $eq: ['$status', 'closed'] }, 1, 0] }
                    },
                    travelRequiredTrainings: {
                        $sum: { $cond: ['$travelRequired', 1, 0] }
                    },
                    materialsProvidedTrainings: {
                        $sum: { $cond: ['$studyMaterialsProvided', 1, 0] }
                    },
                    demoSessionTrainings: {
                        $sum: { $cond: ['$demoSessionBeforeConfirming', 1, 0] }
                    },
                    recommendationsTrainings: {
                        $sum: { $cond: ['$recommendationsFromPastClients', 1, 0] }
                    }
                }
            }
        ]).then((stats) => {
            // Get trainings by mode
            TrainingModel.aggregate([
                {
                    $group: {
                        _id: '$trainingMode',
                        count: { $sum: 1 }
                    }
                },
                { $sort: { count: -1 } }
            ]).then((modeStats) => {
                // Get trainings by experience level
                TrainingModel.aggregate([
                    {
                        $group: {
                            _id: '$minimumExperience',
                            count: { $sum: 1 }
                        }
                    },
                    { $sort: { count: -1 } }
                ]).then((experienceStats) => {
                    // Get trainings by duration
                    TrainingModel.aggregate([
                        {
                            $group: {
                                _id: {
                                    $switch: {
                                        branches: [
                                            { case: { $lte: ['$totalDurationDays', 7] }, then: '1 week or less' },
                                            { case: { $lte: ['$totalDurationDays', 30] }, then: '1 month or less' },
                                            { case: { $lte: ['$totalDurationDays', 90] }, then: '3 months or less' },
                                            { case: { $lte: ['$totalDurationDays', 180] }, then: '6 months or less' }
                                        ],
                                        default: 'More than 6 months'
                                    }
                                },
                                count: { $sum: 1 }
                            }
                        },
                        { $sort: { count: -1 } }
                    ]).then((durationStats) => {
                        res.status(ResponseCode.SUCCESS).json({
                            status: true,
                            message: 'Training statistics retrieved successfully',
                            data: {
                                overview: stats[0] || {
                                    totalTrainings: 0,
                                    activeTrainings: 0,
                                    inactiveTrainings: 0,
                                    closedTrainings: 0,
                                    travelRequiredTrainings: 0,
                                    materialsProvidedTrainings: 0,
                                    demoSessionTrainings: 0,
                                    recommendationsTrainings: 0
                                },
                                trainingModes: modeStats,
                                experienceLevels: experienceStats,
                                durationRanges: durationStats
                            }
                        });
                    });
                });
            });
        }).catch((error: any) => dbError(error, res));
    } catch (error: any) {
        res.status(ResponseCode.SERVER_ERROR).json({
            status: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

const TrainingListManagementController = {
    getAllTrainings,
    getTrainingDetails,
    getTrainingsByCorporate,
    getTrainingStatistics
};

export default TrainingListManagementController;

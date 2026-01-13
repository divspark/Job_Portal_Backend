import { Request, Response } from 'express';
import { InputValidator, dbError } from '../../Lib/Utils/ErrorHandler';
import { ResponseCode } from '../../Lib/Utils/ResponseCode';
import { Res } from '../../Lib/DataTypes/Common';
import TrainerModel from '../../Model/Trainer';
import TrainingApplicationModel, { TrainingApplicationStatus } from '../../Model/TrainingApplication';
import DropdownModel from '../../Model/Dropdown';

// Trainer List Request Interface
interface TrainerListRequest {
    page?: number;
    limit?: number;
    status?: 'active' | 'inactive' | 'blocked' | 'pending';
    search?: string;
    sortBy?: 'createdAt' | 'lastLoginAt' | 'name' | 'signupProgress';
    sortOrder?: 'asc' | 'desc';
    signupStage?: number;
    isVerified?: boolean;
    specialization?: string;
}

// Trainer Response Interface
interface TrainerResponse {
    _id: string;
    name: string;
    email: string;
    profileImage?: string;
    phoneNumber: string;
    
    // Personal Information
    aboutMe?: string;
    dob?: string;
    gender?: string;
    maritalStatus?: string;
    fatherName?: string;
    motherName?: string;
    hasMedicalProblem?: boolean;
    medicalProblemDetails?: string;
    
    // Stage 2: KYC Information (flat)
    panCardNumber?: string;
    panCardImage?: string;
    aadharNumber?: string;
    aadharImage?: string;
    bankAccountNumber?: string;
    bankIFSCCode?: string;
    bankName?: string;
    accountHolderName?: string;
    branchName?: string;
    cancelledChequeImage?: string;
    
    // KYC Details (nested for frontend profile page)
    kycDetails?: {
        panDetails: {
            number: string;
            image: string;
        };
        aadharDetails: {
            number: string;
            image: string;
        };
        bankDetails: {
            accountNumber: string;
            ifscCode: string;
            bankName: string;
            accountHolderName: string;
            branchName: string;
        };
        cancelChequeOrPassbookImage: string;
    };
    
    // Stage 2: Education (from frontend)
    education?: Array<{
        degree: string;
        institution: string;
        studyType?: string;
        startDate: string;
        endDate: string;
        document?: string;
        fieldOfStudy: string;
    }>;
    
    // Stage 3: Address Information
    currentAddress?: string;
    permanentAddress?: string;
    
    // Stage 3: Working/Experience (from frontend)
    WorkingDetails?: {
        companyName: string;
        designation: string;
        startDate: string;
        endDate: string;
    };
    totalMonthsExperience?: number;
    linkedin?: string;
    relievingLetter?: string;
    
    // Stage 4: Certificates (from frontend)
    certificates?: Array<{
        title: string;
        organisation: string;
        issueDate: string;
        expiryDate?: string;
    }>;
    
    // Stage 4: Professional Information
    resume?: string;
    latestQualification?: string;
    qualificationDocuments?: string[];
    expertiseAreas?: Array<{
        _id: string;
        skillName: string;
        isActive: boolean;
    }>;
    customExpertiseAreas?: string[];
    totalYearsExperience?: number;
    expertiseLevel?: string[];
    industryExperience?: string[];
    languagesFluent?: string[];
    certifications?: string[];
    
    // Additional Professional Fields
    professionalAchievements?: string;
    
    // Training-specific fields
    whyProceedWithGigTraining?: string;
    averageMonthlySessions?: number;
    howDidYouKnowAboutOpportunity?: string;
    gigTrainingReason?: string;
    avgMonthlySessions?: string | number;
    opportunitySource?: string;
    opportunitySourceOther?: string;
    
    // Testimonials and Training Images
    testimonials?: Array<{
        clientName?: string;
        clientContactNo?: string;
        clientDesignation?: string;
        clientCompany?: string;
        testimonialText?: string;
        rating?: number;
        date?: string;
        name?: string;
        contactNo?: string;
        organization?: string;
        designation?: string;
    }>;
    trainingImages?: string[];
    trainingPictures?: string[];
    
    // Progress & Status
    signupProgress: number;
    completedStages: number[];
    currentStage: number;
    status: string;
    isVerified: boolean;
    createdAt: string;
    updatedAt: string;
}

// Trainer List Response Interface
interface TrainerListResponse {
    trainers: TrainerResponse[];
    pagination: {
        currentPage: number;
        totalPages: number;
        totalTrainers: number;
        hasNextPage: boolean;
        hasPrevPage: boolean;
    };
}

// Trainer Stats Response Interface
interface TrainerStatsResponse {
    totalTrainers: number;
    activeTrainers: number;
    inactiveTrainers: number;
    pendingTrainers: number;
    blockedTrainers: number;
    verifiedTrainers: number;
    unverifiedTrainers: number;
    stageDistribution: {
        stage1: number;
        stage2: number;
        stage3: number;
        stage4: number;
        stage5: number;
        completed: number;
    };
    recentRegistrations: TrainerResponse[];
}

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

// Helper function to populate expertise areas from dropdown
const populateExpertiseAreas = async (expertiseAreaIds: any[]): Promise<Array<{_id: string, skillName: string, isActive: boolean}>> => {
    if (!expertiseAreaIds || expertiseAreaIds.length === 0) {
        return [];
    }

    try {
        // Get the expertise-area dropdown once
        const expertiseDropdown = await DropdownModel.findOne({ 
            dropdownId: 'expertise-area', 
            isActive: true 
        });

        if (!expertiseDropdown) {
            return expertiseAreaIds.map((id: any) => ({
                _id: id.toString(),
                skillName: 'Unknown',
                isActive: false
            }));
        }

        // Map IDs to expertise values
        return expertiseAreaIds.map((id: any) => {
            const expertiseValue = expertiseDropdown.values.find((v: any) => 
                v._id && v._id.toString() === id.toString()
            );
            
            return {
                _id: id.toString(),
                skillName: expertiseValue ? expertiseValue.label : 'Unknown',
                isActive: expertiseValue ? expertiseValue.isActive : false
            };
        });
    } catch (error) {
        console.error('Error populating expertise areas:', error);
        return expertiseAreaIds.map((id: any) => ({
            _id: id.toString(),
            skillName: 'Unknown',
            isActive: false
        }));
    }
};

// Helper function to format trainer response (async version with expertise areas)
const formatTrainerResponseWithExpertise = async (trainer: any): Promise<TrainerResponse> => {
    const populatedExpertiseAreas = await populateExpertiseAreas(trainer.expertiseAreas);
    const populatedLanguages = await populateLanguagesFluent(trainer.languagesFluent);
    
    return formatTrainerResponse(trainer, populatedExpertiseAreas, populatedLanguages);
};

// Helper function to format trainer response
const formatTrainerResponse = (
    trainer: any,
    populatedExpertiseAreas?: Array<{_id: string, skillName: string, isActive: boolean}>,
    populatedLanguages?: string[]
): TrainerResponse => ({
    _id: trainer._id.toString(),
    name: trainer.name || '',
    email: trainer.email || '',
    profileImage: trainer.profileImage || '',
    phoneNumber: trainer.phoneNumber || '',
    
    // Personal Information
    aboutMe: trainer.aboutMe || '',
    dob: trainer.dob ? trainer.dob.toISOString() : undefined,
    gender: trainer.gender || '',
    maritalStatus: trainer.maritalStatus || '',
    fatherName: trainer.fatherName || '',
    motherName: trainer.motherName || '',
    hasMedicalProblem: trainer.hasMedicalProblem || false,
    medicalProblemDetails: trainer.medicalProblemDetails || '',
    
    // Stage 2: KYC Information (flat for backward compatibility)
    panCardNumber: trainer.panCardNumber || '',
    panCardImage: trainer.panCardImage || '',
    aadharNumber: trainer.aadharNumber || '',
    aadharImage: trainer.aadharImage || '',
    bankAccountNumber: trainer.bankAccountNumber || '',
    bankIFSCCode: trainer.bankIFSCCode || '',
    bankName: trainer.bankName || '',
    accountHolderName: trainer.accountHolderName || '',
    branchName: trainer.branchName || '',
    cancelledChequeImage: trainer.cancelledChequeImage || '',
    
    // KYC Details (nested structure for frontend profile page)
    kycDetails: {
        panDetails: {
            number: trainer.panCardNumber || '',
            image: trainer.panCardImage || ''
        },
        aadharDetails: {
            number: trainer.aadharNumber || '',
            image: trainer.aadharImage || ''
        },
        bankDetails: {
            accountNumber: trainer.bankAccountNumber || '',
            ifscCode: trainer.bankIFSCCode || '',
            bankName: trainer.bankName || '',
            accountHolderName: trainer.accountHolderName || '',
            branchName: trainer.branchName || ''
        },
        cancelChequeOrPassbookImage: trainer.cancelledChequeImage || ''
    },
    
    // Stage 2: Education (from frontend)
    education: trainer.education || [],
    
    // Stage 3: Address Information
    currentAddress: trainer.currentAddress || '',
    permanentAddress: trainer.permanentAddress || '',
    
    // Stage 3: Working/Experience (from frontend)
    WorkingDetails: trainer.WorkingDetails || undefined,
    totalMonthsExperience: trainer.totalMonthsExperience || 0,
    linkedin: trainer.linkedin || '',
    relievingLetter: trainer.relievingLetter || '',
    
    // Stage 4: Certificates (from frontend)
    certificates: trainer.certificates || [],
    
    // Stage 4: Professional Information
    resume: trainer.resume || '',
    latestQualification: trainer.latestQualification || '',
    qualificationDocuments: trainer.qualificationDocuments || [],
    expertiseAreas: populatedExpertiseAreas || [],
    customExpertiseAreas: trainer.customExpertiseAreas || [],
    totalYearsExperience: trainer.totalYearsExperience || 0,
    expertiseLevel: trainer.expertiseLevel || [],
    industryExperience: trainer.industryExperience || [],
    languagesFluent: populatedLanguages ?? trainer.languagesFluent ?? [],
    certifications: trainer.certifications || [],
    
    // Additional Professional Fields
    professionalAchievements: trainer.professionalAchievements || '',
    
    // Training-specific fields
    whyProceedWithGigTraining: trainer.whyProceedWithGigTraining || '',
    averageMonthlySessions: trainer.averageMonthlySessions || 0,
    howDidYouKnowAboutOpportunity: trainer.howDidYouKnowAboutOpportunity || '',
    gigTrainingReason: trainer.gigTrainingReason || trainer.whyProceedWithGigTraining || '',
    avgMonthlySessions: trainer.avgMonthlySessions ?? trainer.averageMonthlySessions ?? '',
    opportunitySource: trainer.opportunitySource || trainer.howDidYouKnowAboutOpportunity || '',
    opportunitySourceOther: trainer.opportunitySourceOther || '',
    
    // Testimonials and Training Images
    testimonials: trainer.testimonials || [],
    trainingImages: trainer.trainingImages || [],
    trainingPictures: trainer.trainingPictures || trainer.trainingImages || [],
    
    // Progress & Status
    signupProgress: trainer.signupProgress || 0,
    completedStages: trainer.completedStages || [],
    currentStage: trainer.currentStage || 1,
    status: trainer.status || 'pending',
    isVerified: trainer.isVerified || false,
    createdAt: trainer.createdAt.toISOString(),
    updatedAt: trainer.updatedAt.toISOString()
});

// Get All Trainers List
const getAllTrainers = (
    req: Request<any, any, any, TrainerListRequest>,
    res: Response<Res<TrainerListResponse>>
): void => {
    const currentAdmin = req.User;
    
    // Check if current admin has trainer-management feature
    if (!currentAdmin || !currentAdmin.allowedFeatures?.includes('trainer-management')) {
        res.status(ResponseCode.AUTH_ERROR).json({
            status: false,
            message: 'You do not have permission to access trainer management'
        });
        return;
    }

    const page = parseInt(String(req.query.page || '1')) || 1;
    const limit = parseInt(String(req.query.limit || '10')) || 10;
    const skip = (page - 1) * limit;

    // Build filter query
    const filter: any = {};
    
    // Status filter
    if (req.query.status) {
        filter.status = req.query.status;
    }
    
    // Signup stage filter
    if (req.query.signupStage) {
        filter.currentStage = req.query.signupStage;
    }
    
    // Verification filter
    if (req.query.isVerified !== undefined) {
        filter.isVerified = String(req.query.isVerified) === 'true';
    }
    
    // Specialization filter - search in expertiseAreas and customExpertiseAreas
    if (req.query.specialization) {
        const specializationRegex = new RegExp(req.query.specialization as string, 'i');
        filter.$or = filter.$or || [];
        filter.$or.push(
            { expertiseAreas: { $elemMatch: { $regex: specializationRegex } } },
            { customExpertiseAreas: { $elemMatch: { $regex: specializationRegex } } }
        );
    }
    
    // Search filter
    if (req.query.search) {
        const searchConditions = [
            { name: { $regex: req.query.search, $options: 'i' } },
            { email: { $regex: req.query.search, $options: 'i' } }
        ];
        
        if (filter.$or) {
            // If specialization filter already set $or, combine with AND
            filter.$and = [
                { $or: filter.$or },
                { $or: searchConditions }
            ];
            delete filter.$or;
        } else {
            filter.$or = searchConditions;
        }
    }

    // Build sort query
    const sortBy = req.query.sortBy || 'createdAt';
    const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;
    const sort: any = {};
    sort[sortBy] = sortOrder;

    Promise.all([
        TrainerModel.find(filter)
            .sort(sort)
            .skip(skip)
            .limit(limit),
        TrainerModel.countDocuments(filter)
    ])
        .then(async ([trainers, totalTrainers]) => {
            const totalPages = Math.ceil(totalTrainers / limit);
            
            // Format trainers with populated expertise areas
            const formattedTrainers = await Promise.all(trainers.map(formatTrainerResponseWithExpertise));
            
            const response: Res<TrainerListResponse> = {
                status: true,
                message: 'Trainers retrieved successfully',
                data: {
                    trainers: formattedTrainers,
                    pagination: {
                        currentPage: page,
                        totalPages,
                        totalTrainers,
                        hasNextPage: page < totalPages,
                        hasPrevPage: page > 1
                    }
                }
            };
            res.status(ResponseCode.SUCCESS).json(response);
        })
        .catch((error) => dbError(error, res));
};

// Get Trainer Statistics
const getTrainerStats = (
    req: Request,
    res: Response<Res<TrainerStatsResponse>>
): void => {
    const currentAdmin = req.User;
    
    // Check if current admin has trainer-management feature
    if (!currentAdmin || !currentAdmin.allowedFeatures?.includes('trainer-management')) {
        res.status(ResponseCode.AUTH_ERROR).json({
            status: false,
            message: 'You do not have permission to access trainer management'
        });
        return;
    }

    Promise.all([
        TrainerModel.countDocuments(),
        TrainerModel.countDocuments({ status: 'active' }),
        TrainerModel.countDocuments({ status: 'inactive' }),
        TrainerModel.countDocuments({ status: 'pending' }),
        TrainerModel.countDocuments({ status: 'blocked' }),
        TrainerModel.countDocuments({ isVerified: true }),
        TrainerModel.countDocuments({ isVerified: false }),
        TrainerModel.countDocuments({ currentStage: 1 }),
        TrainerModel.countDocuments({ currentStage: 2 }),
        TrainerModel.countDocuments({ currentStage: 3 }),
        TrainerModel.countDocuments({ currentStage: 4 }),
        TrainerModel.countDocuments({ currentStage: 5 }),
        TrainerModel.countDocuments({ signupProgress: 100 }),
        TrainerModel.find()
            .sort({ createdAt: -1 })
            .limit(5)
    ])
        .then(async ([
            totalTrainers,
            activeTrainers,
            inactiveTrainers,
            pendingTrainers,
            blockedTrainers,
            verifiedTrainers,
            unverifiedTrainers,
            stage1,
            stage2,
            stage3,
            stage4,
            stage5,
            completed,
            recentRegistrations
        ]) => {
            // Format recent registrations with populated expertise areas
            const formattedRecentRegistrations = await Promise.all(recentRegistrations.map(formatTrainerResponseWithExpertise));
            
            const response: Res<TrainerStatsResponse> = {
                status: true,
                message: 'Trainer statistics retrieved successfully',
                data: {
                    totalTrainers,
                    activeTrainers,
                    inactiveTrainers,
                    pendingTrainers,
                    blockedTrainers,
                    verifiedTrainers,
                    unverifiedTrainers,
                    stageDistribution: {
                        stage1,
                        stage2,
                        stage3,
                        stage4,
                        stage5,
                        completed
                    },
                    recentRegistrations: formattedRecentRegistrations
                }
            };
            res.status(ResponseCode.SUCCESS).json(response);
        })
        .catch((error) => dbError(error, res));
};

// Get Single Trainer Details
const getTrainerById = (
    req: Request<{ id: string }>,
    res: Response<Res<any>>
): void => {
    const currentAdmin = req.User;
    
    // Check if current admin has trainer-management feature
    if (!currentAdmin || !currentAdmin.allowedFeatures?.includes('trainer-management')) {
        res.status(ResponseCode.AUTH_ERROR).json({
            status: false,
            message: 'You do not have permission to access trainer management'
        });
        return;
    }

    const trainerId = req.params.id;

    TrainerModel.findById(trainerId)
        .then(async (trainer) => {
            if (!trainer) {
                res.status(ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Trainer not found'
                });
                return;
            }

            // Get training application statistics for this trainer
            const applicationStats = await TrainingApplicationModel.aggregate([
                {
                    $match: {
                        applicantId: trainer._id,
                        isActive: true
                    }
                },
                {
                    $group: {
                        _id: null,
                        totalApplications: { $sum: 1 },
                        pending: {
                            $sum: {
                                $cond: [{ $eq: ['$status', TrainingApplicationStatus.PENDING] }, 1, 0]
                            }
                        },
                        shortlisted: {
                            $sum: {
                                $cond: [{ $eq: ['$status', TrainingApplicationStatus.SHORTLISTED] }, 1, 0]
                            }
                        },
                        approved: {
                            $sum: {
                                $cond: [{ $eq: ['$status', TrainingApplicationStatus.APPROVED] }, 1, 0]
                            }
                        },
                        enrolled: {
                            $sum: {
                                $cond: [{ $eq: ['$status', TrainingApplicationStatus.ENROLLED] }, 1, 0]
                            }
                        },
                        completed: {
                            $sum: {
                                $cond: [{ $eq: ['$status', TrainingApplicationStatus.COMPLETED] }, 1, 0]
                            }
                        },
                        rejected: {
                            $sum: {
                                $cond: [{ $eq: ['$status', TrainingApplicationStatus.REJECTED] }, 1, 0]
                            }
                        },
                        hold: {
                            $sum: {
                                $cond: [{ $eq: ['$status', TrainingApplicationStatus.HOLD] }, 1, 0]
                            }
                        },
                        dropped: {
                            $sum: {
                                $cond: [{ $eq: ['$status', TrainingApplicationStatus.DROPPED] }, 1, 0]
                            }
                        }
                    }
                }
            ]);

            const appStatsAggregate = applicationStats[0] || {
                totalApplications: 0,
                pending: 0,
                shortlisted: 0,
                approved: 0,
                enrolled: 0,
                completed: 0,
                rejected: 0,
                hold: 0,
                dropped: 0
            };

            const appStats = {
                ...appStatsAggregate,
                selected:
                    (appStatsAggregate.approved ?? 0) +
                    (appStatsAggregate.enrolled ?? 0) +
                    (appStatsAggregate.completed ?? 0)
            };

            const formattedTrainer = await formatTrainerResponseWithExpertise(trainer);
            
            const response = {
                status: true,
                message: 'Trainer retrieved successfully',
                data: {
                    ...formattedTrainer,
                    // Application statistics
                    totalApplications: appStats.totalApplications,
                    acceptedApplications: appStats.selected,
                    rejectedApplications: appStats.rejected,
                    holdUnderReview: (appStats.pending ?? 0) + (appStats.hold ?? 0),
                    // Detailed stats
                    applicationStats: {
                        total: appStats.totalApplications,
                        pending: appStats.pending,
                        shortlisted: appStats.shortlisted,
                        approved: appStats.approved,
                        enrolled: appStats.enrolled,
                        completed: appStats.completed,
                        selected: appStats.selected,
                        rejected: appStats.rejected,
                        hold: appStats.hold,
                        dropped: appStats.dropped
                    }
                }
            };
            res.status(ResponseCode.SUCCESS).json(response);
        })
        .catch((error) => dbError(error, res));
};

const TrainerManagementController = {
    getAllTrainers,
    getTrainerStats,
    getTrainerById
};

export default TrainerManagementController;
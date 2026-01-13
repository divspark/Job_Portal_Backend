import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { dbError } from '../../Lib/Utils/ErrorHandler';
import { ResponseCode } from '../../Lib/Utils/ResponseCode';
import { Res } from '../../Lib/DataTypes/Common';
import JobSeekerModel from '../../Model/JobSeeker';
import TrainerModel from '../../Model/Trainer';
import JobApplicationModel from '../../Model/JobApplication';
import TrainingApplicationModel from '../../Model/TrainingApplication';

/**
 * Get Job Seeker details by ID
 * Corporate can only view job seekers who have applied to their jobs
 */
export const getJobSeekerDetails = async (
    req: Request<{ id: string }>,
    res: Response
): Promise<void> => {
    try {
        const jobSeekerId = req.params.id;
        const corporateId = req.User?._id;

        if (!corporateId) {
            res.status(ResponseCode.AUTH_ERROR).json({
                status: false,
                message: 'Authentication required'
            });
            return;
        }

        // Validate ID format
        if (!mongoose.Types.ObjectId.isValid(jobSeekerId)) {
            res.status(ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: 'Invalid job seeker ID'
            });
            return;
        }

        // Check if job seeker has applied to any of corporate's jobs
        const hasApplied = await JobApplicationModel.exists({
            applicantId: new mongoose.Types.ObjectId(jobSeekerId),
            jobId: {
                $in: await JobApplicationModel.distinct('jobId', {
                    applicantId: new mongoose.Types.ObjectId(jobSeekerId)
                })
            }
        });

        if (!hasApplied) {
            res.status(ResponseCode.FORBIDDEN).json({
                status: false,
                message: 'You can only view job seekers who have applied to your jobs'
            });
            return;
        }

        // Fetch job seeker details
        const jobSeeker = await JobSeekerModel.findById(jobSeekerId)
            .populate('sectorPreference')
            .lean();

        if (!jobSeeker) {
            res.status(ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Job seeker not found'
            });
            return;
        }

        // Get application statistics for this job seeker
        const totalApplications = await JobApplicationModel.countDocuments({
            applicantId: new mongoose.Types.ObjectId(jobSeekerId)
        });

        const response = {
            _id: jobSeeker._id.toString(),
            name: jobSeeker.name,
            profilePicture: jobSeeker.profilePicture,
            email: jobSeeker.email,
            phone: jobSeeker.phone,
            dob: jobSeeker.dob,
            gender: jobSeeker.gender,
            maritalStatus: jobSeeker.maritalStatus,
            
            // Address
            currentAddress: jobSeeker.currentAddress,
            permanentAddress: jobSeeker.permanentAddress,
            
            // Professional Info
            about: jobSeeker.about,
            summary: jobSeeker.summary,
            currentWorkingStatus: jobSeeker.currentWorkingStatus,
            noticePeriod: jobSeeker.noticePeriod,
            resume: jobSeeker.resume,
            
            // Education & Experience
            education: jobSeeker.education,
            experienceDetails: jobSeeker.experienceDetails,
            totalExperience: jobSeeker.totalExperience,
            totalExperienceInMonth: jobSeeker.totalExperienceInMonth,
            
            // Skills & Preferences
            skills: jobSeeker.skills,
            sectorPreference: jobSeeker.sectorPreference,
            roleLookingFor: jobSeeker.roleLookingFor,
            currentIndustry: jobSeeker.currentIndustry,
            areaOfExpertise: jobSeeker.areaOfExpertise,
            functionalArea: jobSeeker.functionalArea,
            preferredLocation: jobSeeker.preferredLocation,
            
            // Salary
            currentSalary: jobSeeker.currentSalary,
            expectedSalary: jobSeeker.expectedSalary,
            ctc: jobSeeker.ctc,
            expectedCtc: jobSeeker.expectedCtc,
            
            // Certifications & Languages
            certifications: jobSeeker.certifications,
            languages: jobSeeker.languages,
            
            // Additional Info
            handelTeams: jobSeeker.handelTeams,
            handelTeamExperience: jobSeeker.handelTeamExperience,
            willingToWork6Days: jobSeeker.willingToWork6Days,
            willingToRelocate: jobSeeker.willingToRelocate,
            relocationPreference: jobSeeker.relocationPreference,
            joinInStartup: jobSeeker.joinInStartup,
            isDifferentlyAbled: jobSeeker.isDifferentlyAbled,
            hasMedicalProblem: jobSeeker.hasMedicalProblem,
            medicalProblemDetails: jobSeeker.medicalProblemDetails,
            willingToTravel: jobSeeker.willingToTravel,
            
            // Status
            status: jobSeeker.status,
            isVerified: jobSeeker.isVerified,
            
            // Statistics
            totalApplications,
            
            createdAt: (jobSeeker as any).createdAt,
            updatedAt: (jobSeeker as any).updatedAt
        };

        res.status(ResponseCode.SUCCESS).json({
            status: true,
            message: 'Job seeker details retrieved successfully',
            data: response
        });
    } catch (error) {
        dbError(error, res);
    }
};

/**
 * Get Trainer details by ID
 * Corporate can only view trainers who have applied to their trainings
 */
export const getTrainerDetails = async (
    req: Request<{ id: string }>,
    res: Response
): Promise<void> => {
    try {
        const trainerId = req.params.id;
        const corporateId = req.User?._id;

        if (!corporateId) {
            res.status(ResponseCode.AUTH_ERROR).json({
                status: false,
                message: 'Authentication required'
            });
            return;
        }

        // Validate ID format
        if (!mongoose.Types.ObjectId.isValid(trainerId)) {
            res.status(ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: 'Invalid trainer ID'
            });
            return;
        }

        // Check if trainer has applied to any of corporate's trainings
        const hasApplied = await TrainingApplicationModel.exists({
            applicantId: new mongoose.Types.ObjectId(trainerId)
        });

        if (!hasApplied) {
            res.status(ResponseCode.FORBIDDEN).json({
                status: false,
                message: 'You can only view trainers who have applied to your trainings'
            });
            return;
        }

        // Fetch trainer details
        const trainer = await TrainerModel.findById(trainerId)
            .populate('user', 'firstName lastName email profileImage')
            .populate('sectorSpecialization')
            .lean();

        if (!trainer) {
            res.status(ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Trainer not found'
            });
            return;
        }

        // Get application statistics
        const totalApplications = await TrainingApplicationModel.countDocuments({
            applicantId: new mongoose.Types.ObjectId(trainerId)
        });

        const trainerAny = trainer as any;
        const user = trainerAny.user;
        const response = {
            _id: trainer._id.toString(),
            userId: user?._id?.toString(),
            firstName: user?.firstName || '',
            lastName: user?.lastName || '',
            email: user?.email || '',
            profileImage: user?.profileImage || '',
            phone: trainerAny.phone,
            
            // Address
            currentAddress: trainer.currentAddress,
            permanentAddress: trainer.permanentAddress,
            
            // Professional Info
            aboutMe: trainer.aboutMe,
            resume: trainer.resume,
            totalYearsExperience: trainer.totalYearsExperience,
            industryExperience: trainer.industryExperience,
            expertiseAreas: trainer.expertiseAreas,
            sectorSpecialization: trainerAny.sectorSpecialization,
            
            // Education & Experience
            education: trainer.education,
            WorkingDetails: trainer.WorkingDetails,
            totalMonthsExperience: trainer.totalMonthsExperience,
            linkedin: trainer.linkedin,
            relievingLetter: trainer.relievingLetter,
            certificates: trainer.certificates,
            
            // Personal Info
            dob: trainer.dob,
            gender: trainer.gender,
            maritalStatus: trainer.maritalStatus,
            fatherName: trainer.fatherName,
            motherName: trainer.motherName,
            hasMedicalProblem: trainer.hasMedicalProblem,
            medicalProblemDetails: trainer.medicalProblemDetails,
            
            // KYC
            kycDetails: trainerAny.kycDetails ? {
                panDetails: {
                    number: trainerAny.kycDetails.panDetails?.number,
                    image: trainerAny.kycDetails.panDetails?.image
                },
                aadharDetails: {
                    number: trainerAny.kycDetails.aadharDetails?.number,
                    image: trainerAny.kycDetails.aadharDetails?.image
                },
                bankDetails: {
                    accountNumber: trainerAny.kycDetails.bankDetails?.accountNumber,
                    accountHolderName: trainerAny.kycDetails.bankDetails?.accountHolderName,
                    bankName: trainerAny.kycDetails.bankDetails?.bankName,
                    ifscCode: trainerAny.kycDetails.bankDetails?.ifscCode,
                    accountType: trainerAny.kycDetails.bankDetails?.accountType
                },
                cancelChequeOrPassbookImage: trainerAny.kycDetails.cancelChequeOrPassbookImage
            } : null,
            
            // Training Info
            professionalAchievements: trainer.professionalAchievements,
            branchName: trainer.branchName,
            whyProceedWithGigTraining: trainer.whyProceedWithGigTraining,
            averageMonthlySessions: trainer.averageMonthlySessions,
            howDidYouKnowAboutOpportunity: trainer.howDidYouKnowAboutOpportunity,
            testimonials: trainer.testimonials,
            trainingImages: trainer.trainingImages,
            
            // Status
            status: trainer.status,
            isVerified: trainer.isVerified,
            
            // Statistics
            totalApplications,
            
            createdAt: trainerAny.createdAt,
            updatedAt: trainerAny.updatedAt
        };

        res.status(ResponseCode.SUCCESS).json({
            status: true,
            message: 'Trainer details retrieved successfully',
            data: response
        });
    } catch (error) {
        dbError(error, res);
    }
};


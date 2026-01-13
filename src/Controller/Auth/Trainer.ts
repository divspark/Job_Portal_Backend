import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { InputValidator, dbError } from '../../Lib/Utils/ErrorHandler';
import { ResponseCode } from '../../Lib/Utils/ResponseCode';
import { Res } from '../../Lib/DataTypes/Common';
import TrainerModel from '../../Model/Trainer';
import passwordHash from 'password-hash';
import jwt from 'jsonwebtoken';
import {
    TrainerStage1Request,
    TrainerStage2Request,
    TrainerStage3Request,
    TrainerStage4Request,
    TrainerStage5Request,
    TrainerLoginRequest,
    TrainerProgressRequest
} from '../../Lib/DataTypes/Requests/Auth/Trainer';
import {
    TrainerStage1Response,
    TrainerStageResponse,
    TrainerLoginResponse,
    TrainerProgressResponse
} from '../../Lib/DataTypes/Responses/Auth/Trainer';
import { TrainerModelType } from '../../Lib/DataTypes/Models/Trainer';

// Helper function to create JWT token
const createToken = (data: Record<string, any>): string => {
    return jwt.sign(data, process.env.JWT_SECRET ?? '', { expiresIn: '24h' });
};

// Stage names for progress tracking
const STAGE_NAMES = [
    'Basic Information',
    'Education Information',
    'Work & Expertise Details',
    'Certificates',
    'Training Portfolio'
];

const TOTAL_STAGES = STAGE_NAMES.length;

// Calculate progress percentage based on completed stages
const calculateProgress = (completedStages: number[]): number => {
    if (!TOTAL_STAGES) {
        return 0;
    }
    const uniqueStages = new Set(completedStages);
    return Math.min(100, Math.round((uniqueStages.size / TOTAL_STAGES) * 100));
};

const mergeCompletedStages = (completedStages: number[] = [], stage: number): number[] => {
    const stagesSet = new Set(completedStages);
    stagesSet.add(stage);
    return Array.from(stagesSet).sort((a, b) => a - b);
};

// Stage 1: Basic Information Signup (before dashboard access)
const signupStage1 = (
    req: Request<any, any, TrainerStage1Request>,
    res: Response<Res<TrainerStage1Response>>
): void => {
    const validationRules = {
        fullName: 'string',
        email: 'required|email',
        password: 'required|string|minLength:6',
        phone: 'required|object',
        'phone.countryCode': 'required|string',
        'phone.number': 'required|string',
        profilePicture: 'string',
        // KYC fields (optional for stage 1, but may be included)
        panDetails: 'object',
        'panDetails.number': 'string',
        'panDetails.image': 'string',
        aadharDetails: 'object',
        'aadharDetails.number': 'string',
        'aadharDetails.image': 'string',
        bankDetails: 'object',
        'bankDetails.accountNumber': 'string',
        'bankDetails.accountHolderName': 'string',
        'bankDetails.bankName': 'string',
        'bankDetails.branchName': 'string',
        'bankDetails.ifscCode': 'string',
        'bankDetails.accountType': 'string',
        cancelChequeOrPassbookImage: 'string',
        // Address fields
        currentAddress: 'object',
        'currentAddress.address': 'string',
        'currentAddress.city': 'string',
        'currentAddress.pincode': 'string',
        'currentAddress.state': 'string',
        permanentAddress: 'object',
        'permanentAddress.address': 'string',
        'permanentAddress.city': 'string',
        'permanentAddress.pincode': 'string',
        'permanentAddress.state': 'string',
        // Professional fields
        resume: 'string'
    };

    InputValidator(req.body, validationRules)
        .then(() => {
            // Validate that fullName is provided
            if (!req.body.fullName || req.body.fullName.trim() === '') {
                res.status(ResponseCode.VALIDATION_ERROR).json({
                    status: false,
                    message: 'fullName is required'
                });
                return;
            }

            // Check if trainer already exists
            TrainerModel.findOne({ email: req.body.email })
                .then((existingTrainer) => {
                    if (existingTrainer) {
                        res.status(ResponseCode.DUPLICATE_KEY_ERROR).json({
                            status: false,
                            message: 'Trainer with this email already exists'
                        });
                        return;
                    }

                    // Create new trainer
                    const trainerId = new mongoose.Types.ObjectId();
                    const token = createToken({ 
                        _id: trainerId, 
                        email: req.body.email, 
                        role: 'trainer' 
                    });

                    // Use fullName directly as name
                    const name = req.body.fullName.trim();

                    const completedStages = [1];
                    const signupProgress = calculateProgress(completedStages);
                    const currentStage = 2;
                    const status: 'active' | 'inactive' | 'pending' = 'pending';

                    const trainerData: TrainerModelType<{ _id: mongoose.Types.ObjectId }> = {
                        _id: trainerId,
                        name: name,
                        email: req.body.email,
                        password: passwordHash.generate(req.body.password, { saltLength: 10 }),
                        phoneNumber: `${req.body.phone.countryCode}${req.body.phone.number}`,
                        profileImage: req.body.profilePicture,
                        // KYC data
                        panCardNumber: req.body.panDetails?.number,
                        panCardImage: req.body.panDetails?.image,
                        aadharNumber: req.body.aadharDetails?.number,
                        aadharImage: req.body.aadharDetails?.image,
                        bankAccountNumber: req.body.bankDetails?.accountNumber,
                        accountHolderName: req.body.bankDetails?.accountHolderName, // ✅ Added
                        bankName: req.body.bankDetails?.bankName, // ✅ Added
                        branchName: req.body.bankDetails?.branchName, // ✅ Added
                        bankIFSCCode: req.body.bankDetails?.ifscCode,
                        cancelledChequeImage: req.body.cancelChequeOrPassbookImage,
                        // Address data (save full object, not just address string)
                        currentAddress: req.body.currentAddress?.address,
                        permanentAddress: req.body.permanentAddress?.address,
                        // Professional data
                        resume: req.body.resume,
                        token,
                        signupProgress,
                        completedStages,
                        currentStage,
                        isVerified: false,
                        status
                    };

                    const trainerModel = new TrainerModel(trainerData);

                    trainerModel.save()
                        .then(() => {
                            const response: Res<TrainerStage1Response> = {
                                status: true,
                                message: 'Stage 1 completed successfully. You can now access the dashboard.',
                                data: {
                                    _id: trainerId.toString(), // ✅ Added trainer ID
                                    name: trainerData.name,
                                    email: trainerData.email,
                                    phoneNumber: trainerData.phoneNumber,
                                    profileImage: trainerData.profileImage,
                                    signupProgress: trainerData.signupProgress,
                                    completedStages: trainerData.completedStages,
                                    currentStage: trainerData.currentStage,
                                    isVerified: trainerData.isVerified,
                                    status: trainerData.status,
                                    token: trainerData.token!,
                                    message: 'Please complete the remaining stages to activate your account',
                                    nextStage: 2
                                }
                            };
                            res.status(ResponseCode.SUCCESS).json(response);
                        })
                        .catch((error) => dbError(error, res));
                })
                .catch((error) => dbError(error, res));
        })
        .catch((error) => {
            res.status(ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: error
            });
        });
};

// Stage 2: Education Information (after dashboard access)
const signupStage2 = (
    req: Request<any, any, any>,
    res: Response<Res<TrainerStageResponse>>
): void => {
    const validationRules = {
        education: 'required|array',
        'education.*.degree': 'string',
        'education.*.institution': 'string',
        'education.*.studyType': 'string',
        'education.*.startDate': 'string',
        'education.*.endDate': 'string',
        'education.*.document': 'string',
        'education.*.fieldOfStudy': 'string'
    };

    InputValidator(req.body, validationRules)
        .then(() => {
            const trainerId = req.User?._id;
            if (!trainerId) {
                res.status(ResponseCode.AUTH_ERROR).json({
                    status: false,
                    message: 'Authentication required'
                });
                return;
            }

            TrainerModel.findById(trainerId)
                .then((trainer) => {
                    if (!trainer) {
                        res.status(ResponseCode.NOT_FOUND_ERROR).json({
                            status: false,
                            message: 'Trainer not found'
                        });
                        return;
                    }

                    const updatedCompletedStages = mergeCompletedStages(trainer.completedStages, 2);
                    const signupProgress = calculateProgress(updatedCompletedStages);

                    // Update trainer with stage 2 data (education)
                    const updateData = {
                        education: req.body.education,
                        signupProgress,
                        completedStages: updatedCompletedStages,
                        currentStage: 3
                    };

                    TrainerModel.findByIdAndUpdate(trainerId, { $set: updateData }, { new: true })
                        .then((updatedTrainer) => {
                            if (!updatedTrainer) {
                                res.status(ResponseCode.NOT_FOUND_ERROR).json({
                                    status: false,
                                    message: 'Failed to update trainer'
                                });
                                return;
                            }

                            const response: Res<TrainerStageResponse> = {
                                status: true,
                                message: 'Stage 2 (Education) completed successfully',
                                data: {
                                    _id: (updatedTrainer._id as any).toString(), // ✅ Added trainer ID
                                    name: updatedTrainer.name,
                                    email: updatedTrainer.email,
                                    phoneNumber: updatedTrainer.phoneNumber,
                                    profileImage: updatedTrainer.profileImage,
                                    signupProgress: updatedTrainer.signupProgress,
                                    completedStages: updatedTrainer.completedStages,
                                    currentStage: updatedTrainer.currentStage,
                                    isVerified: updatedTrainer.isVerified,
                                    status: updatedTrainer.status,
                                    token: updatedTrainer.token!,
                                    message: 'Education information saved successfully',
                                    nextStage: 3
                                }
                            };
                            res.status(ResponseCode.SUCCESS).json(response);
                        })
                        .catch((error) => dbError(error, res));
                })
                .catch((error) => dbError(error, res));
        })
        .catch((error) => {
            res.status(ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: error
            });
        });
};

// Stage 3: Working Details (after dashboard access)
const signupStage3 = (
    req: Request<any, any, any>,
    res: Response<Res<TrainerStageResponse>>
): void => {
    const validationRules = {
        expertiseLevel: 'array',
        totalYearsExperience: 'numeric',
        totalMonthsExperience: 'numeric',
        linkedin: 'string',
        'WorkingDetails.companyName': 'string',
        'WorkingDetails.designation': 'string',
        'WorkingDetails.startDate': 'string',
        'WorkingDetails.endDate': 'string',
        relievingLetter: 'string',
        expertiseAreas: 'array'
    };

    InputValidator(req.body, validationRules)
        .then(() => {
            const trainerId = req.User?._id;
            if (!trainerId) {
                res.status(ResponseCode.AUTH_ERROR).json({
                    status: false,
                    message: 'Authentication required'
                });
                return;
            }

            TrainerModel.findById(trainerId)
                .then((trainer) => {
                    if (!trainer) {
                        res.status(ResponseCode.NOT_FOUND_ERROR).json({
                            status: false,
                            message: 'Trainer not found'
                        });
                        return;
                    }

                    // Convert expertiseAreas string IDs to ObjectIds
                    const expertiseAreaIds = Array.isArray(req.body.expertiseAreas)
                        ? req.body.expertiseAreas.reduce(
                              (acc: mongoose.Types.ObjectId[], id: string) => {
                                  if (mongoose.Types.ObjectId.isValid(id)) {
                                      acc.push(new mongoose.Types.ObjectId(id));
                                  }
                                  return acc;
                              },
                              []
                          )
                        : [];

                    const updatedCompletedStages = mergeCompletedStages(trainer.completedStages, 3);
                    const signupProgress = calculateProgress(updatedCompletedStages);

                    // Update trainer with stage 3 data (working details)
                    const updateData = {
                        expertiseLevel: req.body.expertiseLevel,
                        totalYearsExperience: req.body.totalYearsExperience,
                        totalMonthsExperience: req.body.totalMonthsExperience,
                        linkedin: req.body.linkedin,
                        WorkingDetails: req.body.WorkingDetails,
                        relievingLetter: req.body.relievingLetter,
                        expertiseAreas: expertiseAreaIds,
                        signupProgress,
                        completedStages: updatedCompletedStages,
                        currentStage: 4
                    };

                    TrainerModel.findByIdAndUpdate(trainerId, { $set: updateData }, { new: true })
                        .then((updatedTrainer) => {
                            if (!updatedTrainer) {
                                res.status(ResponseCode.NOT_FOUND_ERROR).json({
                                    status: false,
                                    message: 'Failed to update trainer'
                                });
                                return;
                            }

                            const response: Res<TrainerStageResponse> = {
                                status: true,
                                message: 'Stage 3 (Working Details) completed successfully',
                                data: {
                                    _id: (updatedTrainer._id as any).toString(), // ✅ Added trainer ID
                                    name: updatedTrainer.name,
                                    email: updatedTrainer.email,
                                    phoneNumber: updatedTrainer.phoneNumber,
                                    profileImage: updatedTrainer.profileImage,
                                    signupProgress: updatedTrainer.signupProgress,
                                    completedStages: updatedTrainer.completedStages,
                                    currentStage: updatedTrainer.currentStage,
                                    isVerified: updatedTrainer.isVerified,
                                    status: updatedTrainer.status,
                                    token: updatedTrainer.token!,
                                    message: 'Working details saved successfully',
                                    nextStage: 4
                                }
                            };
                            res.status(ResponseCode.SUCCESS).json(response);
                        })
                        .catch((error) => dbError(error, res));
                })
                .catch((error) => dbError(error, res));
        })
        .catch((error) => {
            res.status(ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: error
            });
        });
};

// Stage 4: Certificates (final stage)
const signupStage4 = (
    req: Request<any, any, any>,
    res: Response<Res<TrainerStageResponse>>
): void => {
    const validationRules = {
        certificates: 'required|array',
        'certificates.*.title': 'string',
        'certificates.*.organisation': 'string',
        'certificates.*.issueDate': 'string',
        'certificates.*.expiryDate': 'string'
    };

    InputValidator(req.body, validationRules)
        .then(() => {
            const trainerId = req.User?._id;
            if (!trainerId) {
                res.status(ResponseCode.AUTH_ERROR).json({
                    status: false,
                    message: 'Authentication required'
                });
                return;
            }

            TrainerModel.findById(trainerId)
                .then((trainer) => {
                    if (!trainer) {
                        res.status(ResponseCode.NOT_FOUND_ERROR).json({
                            status: false,
                            message: 'Trainer not found'
                        });
                        return;
                    }

                    const updatedCompletedStages = mergeCompletedStages(trainer.completedStages, 4);
                    const signupProgress = calculateProgress(updatedCompletedStages);

                    // Update trainer with stage 4 data (certificates)
                    const updateData = {
                        certificates: req.body.certificates,
                        signupProgress,
                        completedStages: updatedCompletedStages,
                        currentStage: 5
                    };

                    TrainerModel.findByIdAndUpdate(trainerId, { $set: updateData }, { new: true })
                        .then((updatedTrainer) => {
                            if (!updatedTrainer) {
                                res.status(ResponseCode.NOT_FOUND_ERROR).json({
                                    status: false,
                                    message: 'Failed to update trainer'
                                });
                                return;
                            }

                            const response: Res<TrainerStageResponse> = {
                                status: true,
                                message: 'Stage 4 (Certificates) completed successfully',
                                data: {
                                    _id: (updatedTrainer._id as any).toString(), // ✅ Added trainer ID
                                    name: updatedTrainer.name,
                                    email: updatedTrainer.email,
                                    phoneNumber: updatedTrainer.phoneNumber,
                                    profileImage: updatedTrainer.profileImage,
                                    signupProgress: updatedTrainer.signupProgress,
                                    completedStages: updatedTrainer.completedStages,
                                    currentStage: updatedTrainer.currentStage,
                                    isVerified: updatedTrainer.isVerified,
                                    status: updatedTrainer.status,
                                    token: updatedTrainer.token!,
                                    message: 'Certificates saved successfully',
                                    nextStage: 5
                                }
                            };
                            res.status(ResponseCode.SUCCESS).json(response);
                        })
                        .catch((error) => dbError(error, res));
                })
                .catch((error) => dbError(error, res));
        })
        .catch((error) => {
            res.status(ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: error
            });
        });
};

// Stage 5: Training Portfolio (final stage)
const signupStage5 = (
    req: Request<any, any, TrainerStage5Request>,
    res: Response<Res<TrainerStageResponse>>
): void => {
    const trainerId = req.User?._id;
    if (!trainerId) {
        res.status(ResponseCode.AUTH_ERROR).json({
            status: false,
            message: 'Authentication required'
        });
        return;
    }

    TrainerModel.findById(trainerId)
        .then((trainer) => {
            if (!trainer) {
                res.status(ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Trainer not found'
                });
                return;
            }

            const trainingPictures = Array.isArray(req.body.trainingPictures)
                ? req.body.trainingPictures.filter((picture) => typeof picture === 'string' && picture.trim() !== '')
                : undefined;

            const testimonials = Array.isArray(req.body.testimonials)
                ? req.body.testimonials
                      .filter((testimonial) => {
                          if (!testimonial) {
                              return false;
                          }
                          const fields = [testimonial.name, testimonial.contactNo, testimonial.organization, testimonial.designation];
                          return fields.some((value) => typeof value === 'string' && value.trim() !== '');
                      })
                      .map((testimonial) => ({
                          clientName: testimonial?.name,
                          name: testimonial?.name,
                          clientContactNo: testimonial?.contactNo,
                          contactNo: testimonial?.contactNo,
                          clientCompany: testimonial?.organization,
                          organization: testimonial?.organization,
                          clientDesignation: testimonial?.designation,
                          designation: testimonial?.designation
                      }))
                : undefined;

            let parsedMedical: boolean | undefined;
            if (typeof req.body.hasMedicalProblem === 'boolean') {
                parsedMedical = req.body.hasMedicalProblem;
            } else if (typeof req.body.hasMedicalProblem === 'string' && req.body.hasMedicalProblem.trim() !== '') {
                parsedMedical = req.body.hasMedicalProblem.toLowerCase() === 'true';
            }

            let averageMonthlySessionsNumeric: number | undefined;
            if (typeof req.body.avgMonthlySessions === 'number') {
                averageMonthlySessionsNumeric = req.body.avgMonthlySessions;
            } else if (typeof req.body.avgMonthlySessions === 'string' && req.body.avgMonthlySessions.trim() !== '') {
                const parsed = Number(req.body.avgMonthlySessions);
                if (Number.isFinite(parsed)) {
                    averageMonthlySessionsNumeric = parsed;
                }
            }

            const updatedCompletedStages = mergeCompletedStages(trainer.completedStages, 5);
            const signupProgress = calculateProgress(updatedCompletedStages);

            const updateData: Record<string, any> = {
                gigTrainingReason: req.body.gigTrainingReason,
                whyProceedWithGigTraining: req.body.gigTrainingReason,
                avgMonthlySessions: req.body.avgMonthlySessions,
                averageMonthlySessions: averageMonthlySessionsNumeric,
                opportunitySource: req.body.opportunitySource,
                howDidYouKnowAboutOpportunity: req.body.opportunitySource,
                opportunitySourceOther: req.body.opportunitySourceOther,
                fatherName: req.body.fatherName,
                motherName: req.body.motherName,
                hasMedicalProblem: parsedMedical,
                professionalAchievements: req.body.professionalAchievements,
                trainingPictures,
                trainingImages: trainingPictures,
                testimonials,
                signupProgress,
                completedStages: updatedCompletedStages,
                currentStage: 5,
                status: 'pending'
            };

            Object.keys(updateData).forEach((key) => {
                if (updateData[key] === undefined) {
                    delete updateData[key];
                }
            });

            TrainerModel.findByIdAndUpdate(trainerId, { $set: updateData }, { new: true })
                .then((updatedTrainer) => {
                    if (!updatedTrainer) {
                        res.status(ResponseCode.NOT_FOUND_ERROR).json({
                            status: false,
                            message: 'Failed to update trainer'
                        });
                        return;
                    }

                    const response: Res<TrainerStageResponse> = {
                        status: true,
                        message: 'Congratulations! All signup stages completed successfully. Your profile is pending admin approval.',
                        data: {
                            _id: (updatedTrainer._id as any).toString(),
                            name: updatedTrainer.name,
                            email: updatedTrainer.email,
                            phoneNumber: updatedTrainer.phoneNumber,
                            profileImage: updatedTrainer.profileImage,
                            signupProgress: updatedTrainer.signupProgress,
                            completedStages: updatedTrainer.completedStages,
                            currentStage: updatedTrainer.currentStage,
                            isVerified: updatedTrainer.isVerified,
                            status: updatedTrainer.status,
                            token: updatedTrainer.token!,
                            message: 'Account setup completed successfully. Awaiting admin approval.',
                            isCompleted: true
                        }
                    };
                    res.status(ResponseCode.SUCCESS).json(response);
                })
                .catch((error) => dbError(error, res));
        })
        .catch((error) => dbError(error, res));
};

// Login
const login = (
    req: Request<any, any, TrainerLoginRequest>,
    res: Response<Res<TrainerLoginResponse>>
): void => {
    InputValidator(req.body, {
        email: 'required|email',
        password: 'required|string'
    })
        .then(() => {
            const { email, password } = req.body;

            TrainerModel.findOne({ email })
                .then((trainer) => {
                    if (!trainer || !trainer.comparePassword || !trainer.comparePassword(password)) {
                        res.status(ResponseCode.AUTH_ERROR).json({
                            status: false,
                            message: 'Invalid email or password'
                        });
                        return;
                    }

                    // Generate new token
                    const token = createToken({
                        _id: trainer._id,
                        email: trainer.email,
                        role: 'trainer'
                    });

                    // Update token in database using findByIdAndUpdate to avoid validation issues
                    TrainerModel.findByIdAndUpdate(
                        trainer._id,
                        { token: token },
                        { new: true, runValidators: false }
                    )
                        .then((updatedTrainer) => {
                            if (!updatedTrainer) {
                                res.status(ResponseCode.SERVER_ERROR).json({
                                    status: false,
                                    message: 'Failed to update trainer profile. Please try again.'
                                });
                                return;
                            }

                            // Continue with successful login response
                            const trainerData = updatedTrainer.toObject();
                            const response: Res<TrainerLoginResponse> = {
                                status: true,
                                message: 'Login successful',
                                data: {
                                    name: trainerData.name || 'Not provided',
                                    email: trainerData.email,
                                    phoneNumber: trainerData.phoneNumber || 'Not provided',
                                    profileImage: trainerData.profileImage,
                                    signupProgress:
                                        typeof trainerData.signupProgress === 'number'
                                            ? trainerData.signupProgress
                                            : calculateProgress(trainerData.completedStages || []),
                                    completedStages: trainerData.completedStages || [1],
                                    currentStage: trainerData.currentStage || 2,
                                    isVerified: trainerData.isVerified || false,
                                    status: trainerData.status || 'pending',
                                    token,
                                    // Include additional profile data if available (only fields defined in TrainerLoginResponse)
                                    panCardNumber: trainerData.panCardNumber,
                                    aadharNumber: trainerData.aadharNumber,
                                    permanentAddress: trainerData.permanentAddress,
                                    currentAddress: trainerData.currentAddress,
                                    resume: trainerData.resume,
                                    latestQualification: trainerData.latestQualification,
                                    totalYearsExperience: trainerData.totalYearsExperience
                                }
                            };
                            res.status(ResponseCode.SUCCESS).json(response);
                        })
                        .catch((error) => {
                            console.error('Error updating trainer:', error);
                            res.status(ResponseCode.SERVER_ERROR).json({
                                status: false,
                                message: 'Failed to update trainer profile. Please try again.'
                            });
                        });
                })
                .catch((error) => dbError(error, res));
        })
        .catch((error) => {
            res.status(ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: error
            });
        });
};

// Get signup progress
const getProgress = (
    req: Request,
    res: Response<Res<TrainerProgressResponse>>
): void => {
    const trainerId = req.User?._id;
    if (!trainerId) {
        res.status(ResponseCode.AUTH_ERROR).json({
            status: false,
            message: 'Authentication required'
        });
        return;
    }

    TrainerModel.findById(trainerId)
        .then((trainer) => {
            if (!trainer) {
                res.status(ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Trainer not found'
                });
                return;
            }

            const response: Res<TrainerProgressResponse> = {
                status: true,
                message: 'Progress retrieved successfully',
                data: {
                    signupProgress: trainer.signupProgress,
                    completedStages: trainer.completedStages,
                    currentStage: trainer.currentStage,
                    totalStages: TOTAL_STAGES,
                    stageNames: STAGE_NAMES
                }
            };
            res.status(ResponseCode.SUCCESS).json(response);
        })
        .catch((error) => dbError(error, res));
};

const TrainerAuthController = {
    signupStage1,
    signupStage2,
    signupStage3,
    signupStage4,
    signupStage5,
    login,
    getProgress
};

export default TrainerAuthController;

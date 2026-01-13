import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { InputValidator, dbError } from '../../Lib/Utils/ErrorHandler';
import { ResponseCode } from '../../Lib/Utils/ResponseCode';
import { Res } from '../../Lib/DataTypes/Common';
import UserModel from '../../Model/User';
import RecruiterModel from '../../Model/Recruiter';
import passwordHash from 'password-hash';
import jwt from 'jsonwebtoken';
import { generateUniqueRecruiterId } from '../../Lib/Utils/IdGenerator';
import { UserModelType } from '../../Lib/DataTypes/Models/User';
import { RecruiterModelType } from '../../Lib/DataTypes/Models/Recruiter';
import {
    RecruiterStage1Request,
    RecruiterStage2Request,
    RecruiterStage3Request,
    RecruiterStage4Request,
    RecruiterStage5Request,
    RecruiterStage6Request,
    RecruiterLoginRequest
} from '../../Lib/DataTypes/Requests/Recruiter/MultiStageRegister';
import {
    RecruiterStageResponse,
    RecruiterMultiStageLoginResponse,
    RecruiterProgressResponse
} from '../../Lib/DataTypes/Responses/Recruiter/MultiStageAuth';

// Helper function to create JWT token
const createToken = (data: Record<string, any>): string => {
    return jwt.sign(data, process.env.JWT_SECRET ?? '', { expiresIn: '24h' });
};

// Stage names for progress tracking
const STAGE_NAMES = [
    'Basic Information',
    'Contact & Address',
    'Professional Background',
    'Specialization & Preferences'
];

// Stage 1: Basic Information Signup (before dashboard access)
const signupStage1 = (
    req: Request<any, any, RecruiterStage1Request>,
    res: Response<Res<RecruiterStageResponse>>
): void => {
    const validationRules = {
        firstName: 'required|string',
        lastName: 'required|string',
        email: 'required|email',
        password: 'required|string|minLength:6',
        profileImage: 'string'
    };

    InputValidator(req.body, validationRules)
        .then(() => {
            // Check if user already exists
            UserModel.findOne({ email: req.body.email })
                .then((existingUser) => {
                    if (existingUser) {
                        res.status(ResponseCode.DUPLICATE_KEY_ERROR).json({
                            status: false,
                            message: 'User with this email already exists'
                        });
                        return;
                    }

                    // Create new user
                    const userId = new mongoose.Types.ObjectId();
                    const token = createToken({ 
                        _id: userId, 
                        email: req.body.email, 
                        role: 'recruiter' 
                    });

                    const userData: UserModelType<{ _id: mongoose.Types.ObjectId }> = {
                        _id: userId,
                        firstName: req.body.firstName,
                        lastName: req.body.lastName,
                        email: req.body.email,
                        password: passwordHash.generate(req.body.password, { saltLength: 10 }),
                        token,
                        role: 'recruiter',
                        profileImage: req.body.profileImage
                    };

                    const userModel = new UserModel(userData);

                    userModel.save()
                        .then(() => {
                            // Generate unique recruiterId
                            generateUniqueRecruiterId(req.body.firstName, req.body.lastName)
                                .then((recruiterId) => {
                                    // Create recruiter profile with stage 1 completion
                                    const recruiterObjId = new mongoose.Types.ObjectId();
                                    const recruiterData: RecruiterModelType<{
                                        _id: mongoose.Types.ObjectId;
                                    }> = {
                                        _id: recruiterObjId,
                                        user: userId,
                                        recruiterId,
                                        signupProgress: 25, // 25% after stage 1 (1/4 stages)
                                        completedStages: [1],
                                        currentStage: 2,
                                        isVerified: false,
                                        status: 'pending',
                                        phone: { number: '', countryCode: '' }, // Will be filled in stage 2
                                        currentAddress: { address: '', city: '', pincode: '' }, // Will be filled in stage 2
                                        permanentAddress: { address: '', city: '', pincode: '' } // Will be filled in stage 2
                                    };

                                    const recruiterModel = new RecruiterModel(recruiterData);

                                    recruiterModel.save()
                                        .then(() => {
                                            const response: Res<RecruiterStageResponse> = {
                                                status: true,
                                                message: 'Stage 1 completed successfully. Please proceed to Stage 2.',
                                                data: {
                                                    firstName: userData.firstName,
                                                    lastName: userData.lastName,
                                                    email: userData.email,
                                                    recruiterId: recruiterData.recruiterId,
                                                    signupProgress: recruiterData.signupProgress,
                                                    completedStages: recruiterData.completedStages,
                                                    currentStage: recruiterData.currentStage,
                                                    isVerified: recruiterData.isVerified,
                                                    status: recruiterData.status,
                                                    token: userData.token,
                                                    message: 'Basic information saved successfully',
                                                    nextStage: 2
                                                }
                                            };
                                            res.status(ResponseCode.SUCCESS).json(response);
                                        })
                                        .catch((error) => dbError(error, res));
                                })
                                .catch((error) => dbError(error, res));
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

// Stage 2: Contact & Address (before dashboard access)
const signupStage2 = (
    req: Request<any, any, RecruiterStage2Request>,
    res: Response<Res<RecruiterStageResponse>>
): void => {
    const validationRules = {
        'phone.number': 'required|string',
        'phone.countryCode': 'required|string',
        'currentAddress.address': 'required|string',
        'currentAddress.city': 'required|string',
        'currentAddress.pincode': 'required|string',
        'permanentAddress.address': 'required|string',
        'permanentAddress.city': 'required|string',
        'permanentAddress.pincode': 'required|string'
    };

    InputValidator(req.body, validationRules)
        .then(() => {
            const userId = req.User?._id;
            if (!userId) {
                res.status(ResponseCode.AUTH_ERROR).json({
                    status: false,
                    message: 'Authentication required'
                });
                return;
            }

            RecruiterModel.findOne({ user: userId })
                .then((recruiter) => {
                    if (!recruiter) {
                        res.status(ResponseCode.NOT_FOUND_ERROR).json({
                            status: false,
                            message: 'Recruiter not found'
                        });
                        return;
                    }

                    // Update recruiter with stage 2 data
                    const updateData = {
                        ...req.body,
                        signupProgress: 50, // 50% after stage 2 (2/4 stages, can now access dashboard)
                        completedStages: [...recruiter.completedStages, 2],
                        currentStage: 3
                    };

                    RecruiterModel.findByIdAndUpdate(recruiter._id, updateData, { new: true })
                        .populate('user')
                        .then((updatedRecruiter) => {
                            if (!updatedRecruiter) {
                                res.status(ResponseCode.NOT_FOUND_ERROR).json({
                                    status: false,
                                    message: 'Failed to update recruiter'
                                });
                                return;
                            }

                            const userData = updatedRecruiter.user as any;
                            const response: Res<RecruiterStageResponse> = {
                                status: true,
                                message: 'Stage 2 completed successfully. You can now access the dashboard!',
                                data: {
                                    firstName: userData.firstName,
                                    lastName: userData.lastName,
                                    email: userData.email,
                                    recruiterId: updatedRecruiter.recruiterId,
                                    signupProgress: updatedRecruiter.signupProgress,
                                    completedStages: updatedRecruiter.completedStages,
                                    currentStage: updatedRecruiter.currentStage,
                                    isVerified: updatedRecruiter.isVerified,
                                    status: updatedRecruiter.status,
                                    token: userData.token,
                                    message: 'Contact and address information saved successfully',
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

// Stage 3: Professional Background (after dashboard access)
const signupStage3 = (
    req: Request<any, any, RecruiterStage3Request>,
    res: Response<Res<RecruiterStageResponse>>
): void => {
    const validationRules = {
        resume: 'required|string',
        totalExperience: 'required|numeric',
        experienceLevel: 'required|array',
        'lastOrganization.position': 'required|string',
        'lastOrganization.employmentType': 'required|string',
        'lastOrganization.startYear': 'required|numeric',
        linkedinProfile: 'string',
        latestQualification: 'required|string'
    };

    InputValidator(req.body, validationRules)
        .then(() => {
            const userId = req.User?._id;
            if (!userId) {
                res.status(ResponseCode.AUTH_ERROR).json({
                    status: false,
                    message: 'Authentication required'
                });
                return;
            }

            RecruiterModel.findOne({ user: userId })
                .then((recruiter) => {
                    if (!recruiter) {
                        res.status(ResponseCode.NOT_FOUND_ERROR).json({
                            status: false,
                            message: 'Recruiter not found'
                        });
                        return;
                    }

                    // Update recruiter with stage 3 data
                    const updateData = {
                        ...req.body,
                        signupProgress: 75, // 75% after stage 3 (3/4 stages)
                        completedStages: [...recruiter.completedStages, 3],
                        currentStage: 4
                    };

                    RecruiterModel.findByIdAndUpdate(recruiter._id, updateData, { new: true })
                        .populate('user')
                        .then((updatedRecruiter) => {
                            if (!updatedRecruiter) {
                                res.status(ResponseCode.NOT_FOUND_ERROR).json({
                                    status: false,
                                    message: 'Failed to update recruiter'
                                });
                                return;
                            }

                            const userData = updatedRecruiter.user as any;
                            const response: Res<RecruiterStageResponse> = {
                                status: true,
                                message: 'Stage 3 (Professional Background) completed successfully',
                                data: {
                                    firstName: userData.firstName,
                                    lastName: userData.lastName,
                                    email: userData.email,
                                    recruiterId: updatedRecruiter.recruiterId,
                                    signupProgress: updatedRecruiter.signupProgress,
                                    completedStages: updatedRecruiter.completedStages,
                                    currentStage: updatedRecruiter.currentStage,
                                    isVerified: updatedRecruiter.isVerified,
                                    status: updatedRecruiter.status,
                                    token: userData.token,
                                    message: 'Professional background saved successfully',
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

// Stage 4: Specialization & Preferences (after dashboard access)
const signupStage4 = (
    req: Request<any, any, RecruiterStage4Request>,
    res: Response<Res<RecruiterStageResponse>>
): void => {
    const validationRules = {
        sectorSpecialization: 'required|array',
        otherSectorSpecification: 'string',
        about: 'required|string',
        joinReason: 'required|string',
        monthlyClosures: 'required|numeric',
        jobSource: 'required|string|in:Social Media,Friends,Job portal,Colleagues,Other',
        otherJobSourceSpecification: 'string'
    };

    InputValidator(req.body, validationRules)
        .then(() => {
            const userId = req.User?._id;
            if (!userId) {
                res.status(ResponseCode.AUTH_ERROR).json({
                    status: false,
                    message: 'Authentication required'
                });
                return;
            }

            RecruiterModel.findOne({ user: userId })
                .then((recruiter) => {
                    if (!recruiter) {
                        res.status(ResponseCode.NOT_FOUND_ERROR).json({
                            status: false,
                            message: 'Recruiter not found'
                        });
                        return;
                    }

                    // Update recruiter with stage 4 data
                    const sectorId = Array.isArray(req.body.sectorSpecialization)
                        ? req.body.sectorSpecialization.reduce(
                              (acc: mongoose.Types.ObjectId[], id: string) => {
                                  if (mongoose.Types.ObjectId.isValid(id)) {
                                      acc.push(new mongoose.Types.ObjectId(id));
                                  }
                                  return acc;
                              },
                              []
                          )
                        : [];
                    
                    const updateData = {
                        ...req.body,
                        sectorSpecialization: sectorId,
                        signupProgress: 100, // 100% after stage 4 (4/4 stages - complete)
                        completedStages: [...recruiter.completedStages, 4],
                        currentStage: 5 // 5 indicates completion (stages 1-4 complete)
                    };

                    console.log('Stage 4 Update Debug:', {
                        recruiterId: recruiter._id,
                        updateData,
                        previousProgress: recruiter.signupProgress,
                        previousStages: recruiter.completedStages
                    });

                    RecruiterModel.findByIdAndUpdate(recruiter._id, updateData, { new: true })
                        .populate('user')
                        .then((updatedRecruiter) => {
                            if (!updatedRecruiter) {
                                res.status(ResponseCode.NOT_FOUND_ERROR).json({
                                    status: false,
                                    message: 'Failed to update recruiter'
                                });
                                return;
                            }

                            console.log('Stage 4 Update Success Debug:', {
                                updatedProgress: updatedRecruiter.signupProgress,
                                updatedStages: updatedRecruiter.completedStages,
                                updatedCurrentStage: updatedRecruiter.currentStage
                            });

                            const userData = updatedRecruiter.user as any;
                            const response: Res<RecruiterStageResponse> = {
                                status: true,
                                message: 'Stage 4 (Specialization & Preferences) completed successfully',
                                data: {
                                    firstName: userData.firstName,
                                    lastName: userData.lastName,
                                    email: userData.email,
                                    recruiterId: updatedRecruiter.recruiterId,
                                    signupProgress: updatedRecruiter.signupProgress,
                                    completedStages: updatedRecruiter.completedStages,
                                    currentStage: updatedRecruiter.currentStage,
                                    isVerified: updatedRecruiter.isVerified,
                                    status: updatedRecruiter.status,
                                    token: userData.token,
                                    message: 'Specialization and preferences saved successfully',
                                    nextStage: undefined // No next stage - signup complete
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



// Login
const login = (
    req: Request<any, any, RecruiterLoginRequest>,
    res: Response<Res<RecruiterMultiStageLoginResponse>>
): void => {
    InputValidator(req.body, {
        email: 'required|email',
        password: 'required|string'
    })
        .then(() => {
            const { email, password } = req.body;

            UserModel.findOne({ email, role: 'recruiter' })
                .then((user) => {
                    if (!user || !user.comparePassword || !user.comparePassword(password)) {
                        res.status(ResponseCode.AUTH_ERROR).json({
                            status: false,
                            message: 'Invalid email or password'
                        });
                        return;
                    }

                    // Find the recruiter profile associated with this user
                    RecruiterModel.findOne({ user: user._id })
                        .then((recruiter) => {
                            if (!recruiter) {
                                res.status(ResponseCode.NOT_FOUND_ERROR).json({
                                    status: false,
                                    message: 'Recruiter profile not found'
                                });
                                return;
                            }

                            // Generate new token
                            const token = createToken({
                                _id: user._id,
                                email: user.email,
                                role: user.role
                            });

                            // Update token in database
                            user.token = token;
                            user.save();

                            const userData = user.toObject();
                            const recruiterData = recruiter.toObject();

                            const response: Res<RecruiterMultiStageLoginResponse> = {
                                status: true,
                                message: 'Login successful',
                                data: {
                                    firstName: userData.firstName,
                                    lastName: userData.lastName,
                                    email: userData.email,
                                    recruiterId: recruiterData.recruiterId,
                                    signupProgress: recruiterData.signupProgress,
                                    completedStages: recruiterData.completedStages,
                                    currentStage: recruiterData.currentStage,
                                    isVerified: recruiterData.isVerified,
                                    status: recruiterData.status,
                                    token,
                                    // Include additional profile data if available
                                    phone: recruiterData.phone,
                                    currentAddress: recruiterData.currentAddress,
                                    permanentAddress: recruiterData.permanentAddress,
                                    resume: recruiterData.resume,
                                    totalExperience: recruiterData.totalExperience,
                                    about: recruiterData.about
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

// Get signup progress
const getProgress = (
    req: Request,
    res: Response<Res<RecruiterProgressResponse>>
): void => {
    const userId = req.User?._id;
    if (!userId) {
        res.status(ResponseCode.AUTH_ERROR).json({
            status: false,
            message: 'Authentication required'
        });
        return;
    }

    RecruiterModel.findOne({ user: userId })
        .then((recruiter) => {
            if (!recruiter) {
                res.status(ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Recruiter not found'
                });
                return;
            }

            // Calculate actual progress based on data presence
            const hasStage2Data = !!(recruiter.phone?.number && recruiter.currentAddress?.address);
            const hasStage3Data = !!(recruiter.totalExperience !== undefined && (recruiter.experienceLevel?.length ?? 0) > 0);
            // ✅ Fixed: Check for required fields from stage 4 (professional info)
            // Stage 4 includes: latestQualification, joinReason, monthlyClosures, jobSource, references, fatherName, motherName
            const hasStage4Data = !!(
                recruiter.latestQualification && 
                recruiter.joinReason && 
                recruiter.monthlyClosures !== undefined &&
                recruiter.jobSource
            );
            
            // Calculate correct progress based on actual data
            let actualProgress = 25; // Stage 1 is always completed
            let actualCompletedStages = [1];
            let actualCurrentStage = 2;
            
            if (hasStage2Data) {
                actualProgress = 50;
                actualCompletedStages = [1, 2];
                actualCurrentStage = 3;
            }
            if (hasStage3Data) {
                actualProgress = 75;
                actualCompletedStages = [1, 2, 3];
                actualCurrentStage = 4;
            }
            if (hasStage4Data) {
                actualProgress = 100;
                actualCompletedStages = [1, 2, 3, 4];
                actualCurrentStage = 5;
            }
            
            // Debug logging
            console.log('Recruiter Progress Debug:', {
                userId,
                storedProgress: recruiter.signupProgress,
                storedStages: recruiter.completedStages,
                storedCurrentStage: recruiter.currentStage,
                actualProgress,
                actualCompletedStages,
                actualCurrentStage,
                hasStage2Data,
                hasStage3Data,
                hasStage4Data,
                progressMismatch: recruiter.signupProgress !== actualProgress
            });
            
            // If there's a mismatch, update the database with correct values
            if (recruiter.signupProgress !== actualProgress || 
                JSON.stringify(recruiter.completedStages) !== JSON.stringify(actualCompletedStages) ||
                recruiter.currentStage !== actualCurrentStage) {
                
                console.log('Progress mismatch detected, updating database...');
                RecruiterModel.findByIdAndUpdate(recruiter._id, {
                    signupProgress: actualProgress,
                    completedStages: actualCompletedStages,
                    currentStage: actualCurrentStage
                }).catch(error => console.error('Failed to update progress:', error));
            }

            const response: Res<RecruiterProgressResponse> = {
                status: true,
                message: 'Progress retrieved successfully',
                data: {
                    signupProgress: actualProgress,
                    completedStages: actualCompletedStages,
                    currentStage: actualCurrentStage,
                    totalStages: 4,
                    stageNames: STAGE_NAMES
                }
            };
            res.status(ResponseCode.SUCCESS).json(response);
        })
        .catch((error) => dbError(error, res));
};

const RecruiterMultiStageAuthController = {
    signupStage1,
    signupStage2,
    signupStage3,
    signupStage4,
    login,
    getProgress
};

export default RecruiterMultiStageAuthController;

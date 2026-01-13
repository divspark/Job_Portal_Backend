import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { InputValidator, dbError } from '../../Lib/Utils/ErrorHandler';
import { ResponseCode } from '../../Lib/Utils/ResponseCode';
import { Res } from '../../Lib/DataTypes/Common';
import RefereeModel from '../../Model/Referee';
import passwordHash from 'password-hash';
import jwt from 'jsonwebtoken';
import {
    RefereeStage1Request,
    RefereeStage2Request,
    RefereeStage3Request,
    RefereeLoginRequest
} from '../../Lib/DataTypes/Requests/Auth/Referee';
import {
    RefereeStageResponse,
    RefereeLoginResponse,
    RefereeProgressResponse
} from '../../Lib/DataTypes/Responses/Auth/Referee';
import { RefereeModelType } from '../../Lib/DataTypes/Models/Referee';

// Helper function to create JWT token
const createToken = (data: Record<string, any>): string => {
    return jwt.sign(data, process.env.JWT_SECRET ?? '', { expiresIn: '24h' });
};

// Stage names for progress tracking
const STAGE_NAMES = [
    'Basic Information',
    'Professional Background',
    'Referee Details'
];

// Stage 1: Basic Information Signup (before dashboard access)
const signupStage1 = (
    req: Request<any, any, RefereeStage1Request>,
    res: Response<Res<RefereeStageResponse>>
): void => {
    const validationRules = {
        firstName: 'required|string',
        lastName: 'required|string',
        email: 'required|email',
        password: 'required|string|minLength:6',
        phoneNumber: 'required|string',
        profileImage: 'string'
    };

    InputValidator(req.body, validationRules)
        .then(() => {
            // Check if referee already exists
            RefereeModel.findOne({ email: req.body.email })
                .then((existingReferee) => {
                    if (existingReferee) {
                        res.status(ResponseCode.DUPLICATE_KEY_ERROR).json({
                            status: false,
                            message: 'Referee with this email already exists'
                        });
                        return;
                    }

                    // Create new referee
                    const refereeId = new mongoose.Types.ObjectId();
                    const token = createToken({ 
                        _id: refereeId, 
                        email: req.body.email, 
                        role: 'referee' 
                    });

                    const refereeData: RefereeModelType<{ _id: mongoose.Types.ObjectId }> = {
                        _id: refereeId,
                        firstName: req.body.firstName,
                        lastName: req.body.lastName,
                        email: req.body.email,
                        password: passwordHash.generate(req.body.password, { saltLength: 10 }),
                        phoneNumber: req.body.phoneNumber,
                        profileImage: req.body.profileImage,
                        token,
                        signupProgress: 33, // 33% after stage 1 (1/3 stages)
                        completedStages: [1],
                        currentStage: 2,
                        isVerified: false,
                        status: 'pending'
                    };

                    const refereeModel = new RefereeModel(refereeData);

                    refereeModel.save()
                        .then(() => {
                            const response: Res<RefereeStageResponse> = {
                                status: true,
                                message: 'Stage 1 completed successfully. You can now access the dashboard.',
                                data: {
                                    firstName: refereeData.firstName,
                                    lastName: refereeData.lastName,
                                    email: refereeData.email,
                                    phoneNumber: refereeData.phoneNumber,
                                    profileImage: refereeData.profileImage,
                                    signupProgress: refereeData.signupProgress,
                                    completedStages: refereeData.completedStages,
                                    currentStage: refereeData.currentStage,
                                    isVerified: refereeData.isVerified,
                                    status: refereeData.status,
                                    token: refereeData.token!,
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

// Stage 2: Professional Background (after dashboard access)
const signupStage2 = (
    req: Request<any, any, RefereeStage2Request>,
    res: Response<Res<RefereeStageResponse>>
): void => {
    const validationRules = {
        currentCompany: 'required|string',
        currentDesignation: 'required|string',
        totalExperience: 'required|numeric',
        industryExperience: 'required|array',
        functionalAreas: 'required|array',
        expertiseAreas: 'required|array'
    };

    InputValidator(req.body, validationRules)
        .then(() => {
            const refereeId = req.User?._id;
            if (!refereeId) {
                res.status(ResponseCode.AUTH_ERROR).json({
                    status: false,
                    message: 'Authentication required'
                });
                return;
            }

            RefereeModel.findById(refereeId)
                .then((referee) => {
                    if (!referee) {
                        res.status(ResponseCode.NOT_FOUND_ERROR).json({
                            status: false,
                            message: 'Referee not found'
                        });
                        return;
                    }

                    // Update referee with stage 2 data
                    const updateData = {
                        ...req.body,
                        signupProgress: 67, // 67% after stage 2
                        completedStages: [...referee.completedStages, 2],
                        currentStage: 3
                    };

                    RefereeModel.findByIdAndUpdate(refereeId, updateData, { new: true })
                        .then((updatedReferee) => {
                            if (!updatedReferee) {
                                res.status(ResponseCode.NOT_FOUND_ERROR).json({
                                    status: false,
                                    message: 'Failed to update referee'
                                });
                                return;
                            }

                            const response: Res<RefereeStageResponse> = {
                                status: true,
                                message: 'Stage 2 (Professional Background) completed successfully',
                                data: {
                                    firstName: updatedReferee.firstName,
                                    lastName: updatedReferee.lastName,
                                    email: updatedReferee.email,
                                    phoneNumber: updatedReferee.phoneNumber,
                                    profileImage: updatedReferee.profileImage,
                                    signupProgress: updatedReferee.signupProgress,
                                    completedStages: updatedReferee.completedStages,
                                    currentStage: updatedReferee.currentStage,
                                    isVerified: updatedReferee.isVerified,
                                    status: updatedReferee.status,
                                    token: updatedReferee.token!,
                                    message: 'Professional background saved successfully',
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

// Stage 3: Referee Details (final stage)
const signupStage3 = (
    req: Request<any, any, RefereeStage3Request>,
    res: Response<Res<RefereeStageResponse>>
): void => {
    const validationRules = {
        refereeType: 'required|string|in:internal,external,consultant',
        organizationAffiliation: 'required|string',
        referenceCapacity: 'required|string',
        specializations: 'required|array',
        availabilityHours: 'required|string',
        preferredCommunicationMode: 'required|array'
    };

    InputValidator(req.body, validationRules)
        .then(() => {
            const refereeId = req.User?._id;
            if (!refereeId) {
                res.status(ResponseCode.AUTH_ERROR).json({
                    status: false,
                    message: 'Authentication required'
                });
                return;
            }

            RefereeModel.findById(refereeId)
                .then((referee) => {
                    if (!referee) {
                        res.status(ResponseCode.NOT_FOUND_ERROR).json({
                            status: false,
                            message: 'Referee not found'
                        });
                        return;
                    }

                    // Update referee with stage 3 data (final stage)
                    const updateData = {
                        ...req.body,
                        signupProgress: 100, // 100% completion
                        completedStages: [...referee.completedStages, 3],
                        currentStage: 3, // All stages complete
                        status: 'active' // Activate account after completion
                    };

                    RefereeModel.findByIdAndUpdate(refereeId, updateData, { new: true })
                        .then((updatedReferee) => {
                            if (!updatedReferee) {
                                res.status(ResponseCode.NOT_FOUND_ERROR).json({
                                    status: false,
                                    message: 'Failed to update referee'
                                });
                                return;
                            }

                            const response: Res<RefereeStageResponse> = {
                                status: true,
                                message: 'Congratulations! All signup stages completed successfully. Your account is now active.',
                                data: {
                                    firstName: updatedReferee.firstName,
                                    lastName: updatedReferee.lastName,
                                    email: updatedReferee.email,
                                    phoneNumber: updatedReferee.phoneNumber,
                                    profileImage: updatedReferee.profileImage,
                                    signupProgress: updatedReferee.signupProgress,
                                    completedStages: updatedReferee.completedStages,
                                    currentStage: updatedReferee.currentStage,
                                    isVerified: updatedReferee.isVerified,
                                    status: updatedReferee.status,
                                    token: updatedReferee.token!,
                                    message: 'Account setup completed successfully',
                                    isCompleted: true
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
    req: Request<any, any, RefereeLoginRequest>,
    res: Response<Res<RefereeLoginResponse>>
): void => {
    InputValidator(req.body, {
        email: 'required|email',
        password: 'required|string'
    })
        .then(() => {
            const { email, password } = req.body;

            RefereeModel.findOne({ email })
                .then((referee) => {
                    if (!referee || !referee.comparePassword || !referee.comparePassword(password)) {
                        res.status(ResponseCode.AUTH_ERROR).json({
                            status: false,
                            message: 'Invalid email or password'
                        });
                        return;
                    }

                    // Generate new token
                    const token = createToken({
                        _id: referee._id,
                        email: referee.email,
                        role: 'referee'
                    });

                    // Update token in database
                    referee.token = token;
                    referee.save();

                    const refereeData = referee.toObject();
                    const response: Res<RefereeLoginResponse> = {
                        status: true,
                        message: 'Login successful',
                        data: {
                            firstName: refereeData.firstName,
                            lastName: refereeData.lastName,
                            email: refereeData.email,
                            phoneNumber: refereeData.phoneNumber,
                            profileImage: refereeData.profileImage,
                            signupProgress: refereeData.signupProgress,
                            completedStages: refereeData.completedStages,
                            currentStage: refereeData.currentStage,
                            isVerified: refereeData.isVerified,
                            status: refereeData.status,
                            token,
                            // Include additional profile data if available
                            currentCompany: refereeData.currentCompany,
                            currentDesignation: refereeData.currentDesignation,
                            totalExperience: refereeData.totalExperience,
                            refereeType: refereeData.refereeType,
                            organizationAffiliation: refereeData.organizationAffiliation
                        }
                    };
                    res.status(ResponseCode.SUCCESS).json(response);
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
    res: Response<Res<RefereeProgressResponse>>
): void => {
    const refereeId = req.User?._id;
    if (!refereeId) {
        res.status(ResponseCode.AUTH_ERROR).json({
            status: false,
            message: 'Authentication required'
        });
        return;
    }

    RefereeModel.findById(refereeId)
        .then((referee) => {
            if (!referee) {
                res.status(ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Referee not found'
                });
                return;
            }

            const response: Res<RefereeProgressResponse> = {
                status: true,
                message: 'Progress retrieved successfully',
                data: {
                    signupProgress: referee.signupProgress,
                    completedStages: referee.completedStages,
                    currentStage: referee.currentStage,
                    totalStages: 3,
                    stageNames: STAGE_NAMES
                }
            };
            res.status(ResponseCode.SUCCESS).json(response);
        })
        .catch((error) => dbError(error, res));
};

const RefereeAuthController = {
    signupStage1,
    signupStage2,
    signupStage3,
    login,
    getProgress
};

export default RefereeAuthController;

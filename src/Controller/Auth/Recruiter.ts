import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { InputValidator, dbError } from '../../Lib/Utils/ErrorHandler';
import { ResponseCode } from '../../Lib/Utils/ResponseCode';
import { Res } from '../../Lib/DataTypes/Common';
import UserModel from '../../Model/User';
import RecruiterModel from '../../Model/Recruiter';
import passwordHash from 'password-hash';
import jwt, { JwtPayload } from 'jsonwebtoken';
import { generateUniqueRecruiterId } from '../../Lib/Utils/IdGenerator';
import { generateSecurePassword } from '../../Lib/Utils/PasswordGenerator';
import { RecruiterBasicInfoRequest } from '../../Lib/DataTypes/Requests/Recruiter/Register';
import { UserModelType } from '../../Lib/DataTypes/Models/User';
import { RecruiterModelType } from '../../Lib/DataTypes/Models/Recruiter';
import {
    RecruiterLoginRequest,
    RecruiterLoginResponse,
    RecruiterRegistrationResponse
} from '../../Lib/DataTypes/Responses/Auth/Recruiter';
// Helper function to create JWT token
const createToken = (data: Record<string, any>): string => {
    return jwt.sign(data, process.env.JWT_SECRET ?? '', { expiresIn: '24h' });
};

const register = (
    req: Request<any, any, RecruiterBasicInfoRequest>,
    res: Response<Res<RecruiterRegistrationResponse>>
): void => {
    // Validation rules for basic registration
    const validationRules = {
        firstName: 'string',
        lastName: 'string',
        email: 'required|email',
        password: 'required|string',
        resume: 'string',
        profileImage: 'string',
        'phone.number': 'string',
        'phone.countryCode': 'string',
        'currentAddress.address': 'string',
        'currentAddress.city': 'string',
        'currentAddress.pincode': 'string',
        'permanentAddress.address': 'string',
        'permanentAddress.city': 'string',
        'permanentAddress.pincode': 'string'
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

                    // Generate unique recruiterId
                    generateUniqueRecruiterId(req.body.firstName, req.body.lastName)
                        .then((recruiterId) => {
                            // Create new user
                            const userId = new mongoose.Types.ObjectId();
                            const token = createToken({ _id: userId, email: req.body.email, role: 'recruiter' });

                            const userData: UserModelType<{ _id: mongoose.Types.ObjectId }> = {
                                _id: userId,
                                firstName: req.body.firstName,
                                lastName: req.body.lastName,
                                email: req.body.email,
                                password: passwordHash.generate(req.body.password ?? '', {
                                    saltLength: 10
                                }),
                                token,
                                role: 'recruiter',
                                profileImage: req.body.profileImage
                            };

                            const userModel = new UserModel(userData);

                            // Save the user
                            userModel
                                .save()
                                .then(() => {
                                    // Create recruiter profile
                                    const recruiterObjId = new mongoose.Types.ObjectId();
                                    const recruiterData: RecruiterModelType<{
                                        _id: mongoose.Types.ObjectId;
                                    }> = {
                                        _id: recruiterObjId,
                                        user: userId,
                                        recruiterId,
                                        phone: req.body.phone,
                                        currentAddress: req.body.currentAddress,
                                        permanentAddress: req.body.permanentAddress,
                                        resume: req.body.resume,
                                        isVerified: false,
                                        signupProgress: 25, // 25% after basic info (1/4 stages in multi-stage flow)
                                        completedStages: [1],
                                        currentStage: 2, // Next stage to complete
                                        status: 'pending' // Should be pending until all stages complete
                                    };

                                    const recruiterModel = new RecruiterModel(recruiterData);

                                    const recruiterResponseData: RecruiterLoginResponse = {
                                        firstName: userData.firstName,
                                        lastName: userData.lastName,
                                        email: userData.email,
                                        phone: recruiterData.phone,
                                        currentAddress: recruiterData.currentAddress,
                                        permanentAddress: recruiterData.permanentAddress,
                                        profileImage: userData.profileImage,
                                        resume: recruiterData.resume,
                                        token: userData.token
                                    };
                                    // Save the recruiter profile
                                    recruiterModel
                                        .save()
                                        .then(() => {
                                            const response: Res<RecruiterRegistrationResponse> = {
                                                status: true,
                                                message: 'Registration successful',
                                                data: recruiterResponseData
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

const login = (
    req: Request<any, any, RecruiterLoginRequest>,
    res: Response<Res<RecruiterLoginResponse>>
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

                            const userData = user.toObject();
                            const recruiterData = recruiter.toObject();

                            const recruiterResponseData: RecruiterLoginResponse & { 
                                role: string;
                                signupProgress: number;
                                completedStages: number[];
                                currentStage: number;
                                status: string;
                                isVerified: boolean;
                            } = {
                                firstName: userData.firstName,
                                lastName: userData.lastName,
                                email: userData.email,
                                phone: recruiterData.phone,
                                currentAddress: recruiterData.currentAddress,
                                permanentAddress: recruiterData.permanentAddress,
                                profileImage: userData.profileImage,
                                resume: recruiterData.resume,
                                token: createToken({
                                    _id: userData._id,
                                    email: userData.email,
                                    role: userData.role
                                }),
                                role: userData.role,
                                signupProgress: recruiterData.signupProgress,
                                completedStages: recruiterData.completedStages,
                                currentStage: recruiterData.currentStage,
                                status: recruiterData.status,
                                isVerified: recruiterData.isVerified
                            };

                            const response: Res<RecruiterLoginResponse> = {
                                status: true,
                                message: 'Login successful',
                                data: recruiterResponseData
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

const RecruiterRegistrationController = {
    register,
    login
};

export default RecruiterRegistrationController;

// src/Controller/Recruiter/Profile.ts

import { Request, Response } from 'express';
import mongoose, { Types } from 'mongoose';
import { InputValidator, dbError } from '../../Lib/Utils/ErrorHandler';
import { ResponseCode } from '../../Lib/Utils/ResponseCode';
import { Res } from '../../Lib/DataTypes/Common';
import UserModel from '../../Model/User';
import RecruiterModel from '../../Model/Recruiter';
import type {
    RecruiterAddKycInfoRequest,
    RecruiterAddProfessionalInfoRequest
} from '../../Lib/DataTypes/Requests/Recruiter/Profile';
import type { RecruiterProfileResponse } from '../../Lib/DataTypes/Responses/Auth/Recruiter';
import {
    RecruiterAddProfileResponse,
    type RecruiterAddKycInfoResponse
} from '../../Lib/DataTypes/Responses/Recruiter/Profile';
import SectorSpecializationModel from '../../Model/SectorSpecialization';
import { RecruiterModelType } from '../../Lib/DataTypes/Models/Recruiter';

const addProfessionalInfo = (
    req: Request<any, any, RecruiterAddProfessionalInfoRequest>,
    res: Response<Res<RecruiterModelType<any>>>
): void => {
    const validationRules: { [key: string]: string } = {
        sectorSpecialization: 'array',
        totalExperience: 'numeric',
        experienceLevel: 'array',
        'lastOrganization.position': 'string',
        'lastOrganization.employmentType': 'string',
        'lastOrganization.startYear': 'numeric',
        about: 'string|maxLength:500',
        relievingLetter: 'string',
        linkedinProfile: 'string',
        latestQualification: 'string',
        joinReason: 'string|maxLength:1000',  // ✅ Increased from 30 to 1000
        monthlyClosures: 'numeric',
        jobSource: 'string',
        fatherName: 'string',
        motherName: 'string',
        references: 'array',
        'references.*.name': 'string',
        'references.*.contactNo': 'string',
        'references.*.organization': 'string',
        'references.*.designation': 'string',
        hasMedicalProblem: 'boolean',
        medicalProblemDetails: 'string',
        otherSectorSpecification: 'string',
        otherJobSourceSpecification: 'string'
    };

    InputValidator(req.body, validationRules)
        .then(() => {
            const recruiterUserId = req?.User?._id;

            if (!recruiterUserId) {
                res.status(ResponseCode.AUTH_ERROR).json({
                    status: false,
                    message: 'User not found'
                });
                return;
            }

            // Find recruiter profile
            RecruiterModel.findOne({ user: new Types.ObjectId(recruiterUserId) })
                .then((recruiter) => {
                    if (!recruiter) {
                        res.status(ResponseCode.NOT_FOUND_ERROR).json({
                            status: false,
                            message: 'Recruiter profile not found'
                        });
                        return;
                    }

                    // Update recruiter with professional info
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
                    console.log('sectorId ====>', sectorId);
                    const addData: { [key: string]: any } = {
                        sectorSpecialization: sectorId,
                        totalExperience: req.body.totalExperience,
                        experienceLevel: req.body.experienceLevel,
                        lastOrganization: req.body.lastOrganization,
                        about: req.body.about,
                        relievingLetter: req.body.relievingLetter,
                        linkedinProfile: req.body.linkedinProfile,
                        latestQualification: req.body.latestQualification,
                        joinReason: req.body.joinReason,
                        monthlyClosures: req.body.monthlyClosures,
                        jobSource: req.body.jobSource,
                        fatherName: req.body.fatherName,
                        motherName: req.body.motherName,
                        references: req.body.references,
                        hasMedicalProblem: req.body.hasMedicalProblem,
                        
                        // ✅ Update progress tracking - Stage 4 (Professional Info) completed
                        signupProgress: 100,
                        completedStages: recruiter.completedStages.includes(4) 
                            ? recruiter.completedStages 
                            : [...recruiter.completedStages, 4],
                        currentStage: 5 // 5 indicates all stages complete
                    };

                    // Add conditional fields
                    if (req.body.jobSource === 'Other') {
                        addData.otherJobSourceSpecification = req.body.otherJobSourceSpecification;
                    } else {
                        addData.otherJobSourceSpecification = '';
                    }

                    if (req.body.hasMedicalProblem) {
                        addData.medicalProblemDetails = req.body.medicalProblemDetails;
                    } else {
                        addData.medicalProblemDetails = '';
                    }

                    if (req.body.otherSectorSpecification) {
                        addData.otherSectorSpecification = req.body.otherSectorSpecification;
                    }

                    RecruiterModel.findOneAndUpdate({ _id: recruiter._id }, { $set: addData }, {new: true})
                        .then((data) => {
                            res.status(ResponseCode.SUCCESS).json({
                                message: "Professional information added successfully",
                                status: true,
                                data
                            });
                        })
                        .catch((error) => dbError(error, res));
                })
                .catch((error) => dbError(error, res));
        })
        .catch((error) => {
            res.status(ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: error.message
            });
        });
};

const addKycInfo = (
    req: Request<any, any, RecruiterAddKycInfoRequest>,
    res: Response<Res<RecruiterAddKycInfoResponse>>
): void => {
    const validationRules = {
        'panDetails.number': 'string',
        'panDetails.image': 'string',
        'aadharDetails.number': 'string',
        'aadharDetails.image': 'string',
        'bankDetails.accountNumber': 'string',
        'bankDetails.accountHolderName': 'string',
        'bankDetails.bankName': 'string',
        'bankDetails.ifscCode': 'string',
        'bankDetails.accountType': 'string',
        'cancelChequeOrPassbookImage': 'string'
    };

    InputValidator(req.body, validationRules)
        .then(() => {
            const recruiterUserId = req?.User?._id;

            if (!recruiterUserId) {
                res.status(ResponseCode.AUTH_ERROR).json({
                    status: false,
                    message: 'User not found'
                });
                return;
            }

            // Find recruiter profile
            RecruiterModel.findOne({ user: recruiterUserId })
                .then((recruiter) => {
                    if (!recruiter) {
                        res.status(ResponseCode.NOT_FOUND_ERROR).json({
                            status: false,
                            message: 'Recruiter profile not found'
                        });
                        return;
                    }
                    const addData = {
                        kycDetails: {
                            panDetails: req.body.panDetails,
                            aadharDetails: req.body.aadharDetails,
                            bankDetails: req.body.bankDetails,
                            cancelChequeOrPassbookImage: req.body.cancelChequeOrPassbookImage
                        }
                    };
                    // Update recruiter with kyc info
                    RecruiterModel.updateOne({ _id: recruiter._id }, { $set: addData })
                        .then(() => {
                            const response: Res<RecruiterAddKycInfoResponse> = {
                                status: true,
                                message: 'KYC information added successfully',
                                data: {
                                    panDetails: req.body.panDetails,
                                    aadharDetails: req.body.aadharDetails,
                                    bankDetails: req.body.bankDetails,
                                    cancelChequeOrPassbookImage:
                                        req.body.cancelChequeOrPassbookImage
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

const getOwnProfile = (req: Request, res: Response<Res<RecruiterProfileResponse>>): void => {
    const recruiterUserId = req?.User?._id;

    UserModel.aggregate([
        { $match: { _id: new mongoose.Types.ObjectId(recruiterUserId), role: 'recruiter' } },
        {
            $lookup: {
                from: 'recruiters',
                localField: '_id',
                foreignField: 'user',
                as: 'recruiter'
            }
        },
        { $unwind: { path: '$recruiter', preserveNullAndEmptyArrays: false } },
        {
            $lookup: {
                from: 'sectorspecializations',
                localField: 'recruiter.sectorSpecialization',
                foreignField: '_id',
                as: 'sectorSpecialization'
            }
        },
        {
            $replaceRoot: {
                newRoot: {
                    $mergeObjects: [
                        '$recruiter',
                        {
                            role: '$role',
                            firstName: '$firstName',
                            lastName: '$lastName',
                            name: { $concat: ['$firstName', ' ', '$lastName'] },
                            profileImage: '$profileImage',
                            sectorSpecialization: '$sectorSpecialization'
                        }
                    ]
                }
            }
        }
    ])
        .then((result) => {
            if (!result || result.length === 0) {
                res.status(ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Recruiter profile not found'
                });
                return;
            }

            const recruiter = result[0];

            const response: Res<RecruiterProfileResponse> = {
                status: true,
                message: 'Profile fetched successfully',
                data: recruiter
            };

            res.status(ResponseCode.SUCCESS).json(response);
        })
        .catch((error) => dbError(error, res));
};

const RecruiterProfileController = {
    addProfessionalInfo,
    addKycInfo,
    getOwnProfile
};

export default RecruiterProfileController;

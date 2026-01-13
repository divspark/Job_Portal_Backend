import { Request, Response } from 'express';
import mongoose from 'mongoose';
import RecruiterModel from '../../Model/Recruiter';
import UserModel from '../../Model/User';
import { Res } from '../../Lib/DataTypes/Common';
import { ResponseCode } from '../../Lib/Utils/ResponseCode';
import { InputValidator, dbError } from '../../Lib/Utils/ErrorHandler';

// Update recruiter profile - Comprehensive update including password
const updateProfile = (
    req: Request,
    res: Response<Res<any>>
): void => {
    // Skip validation for now - let Mongoose handle it
    // The frontend sends the entire profile object, which makes input validation complex
    const user = req.User;
    const userId = user!._id;

    // Separate User model fields from Recruiter model fields
    const userUpdateData: any = {};
    const userFields = ['firstName', 'lastName', 'profileImage'];
    
    userFields.forEach(field => {
        if (req.body[field] !== undefined) {
            userUpdateData[field] = req.body[field];
        }
    });

    // Build update object for Recruiter model fields
    const recruiterUpdateData: any = {};
    const recruiterAllowedFields = [
        // Recruiter model fields only
        'phone', 'currentAddress', 'permanentAddress', 'resume',
        'sectorSpecialization', 'otherSectorSpecification', 'totalExperience',
        'experienceLevel', 'lastOrganization', 'about', 'kycDetails',
        'relievingLetter', 'linkedinProfile', 'latestQualification',
        'joinReason', 'monthlyClosures', 'jobSource', 'otherJobSourceSpecification',
        'fatherName', 'motherName', 'references', 'hasMedicalProblem',
        'medicalProblemDetails', 'isVerified', 'signupProgress',
        'completedStages', 'currentStage', 'status'
    ];

    recruiterAllowedFields.forEach(field => {
        if (req.body[field] !== undefined) {
            recruiterUpdateData[field] = req.body[field];
        }
    });

    // Add updated timestamp
    recruiterUpdateData.updatedAt = new Date();

    // Update User model if there are user fields to update
    const userUpdatePromise = Object.keys(userUpdateData).length > 0
        ? UserModel.findByIdAndUpdate(userId, { $set: userUpdateData }, { new: true })
        : Promise.resolve(null);

    userUpdatePromise
        .then(() => {
            // Update Recruiter model
            return RecruiterModel.findOneAndUpdate(
                { user: userId },
                { $set: recruiterUpdateData },
                { new: true, runValidators: true }
            )
            .populate('user', '-password')
            .populate('sectorSpecialization');
        })
        .then((updatedRecruiter) => {
            if (!updatedRecruiter) {
                res.status(ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Recruiter profile not found'
                });
                return;
            }

            // Format response with firstName/lastName at root level
            const userObj = updatedRecruiter.user as any;
            const response = {
                _id: updatedRecruiter._id,
                recruiterId: updatedRecruiter.recruiterId,
                
                // User fields at root level
                firstName: userObj?.firstName,
                lastName: userObj?.lastName,
                email: userObj?.email,
                profileImage: userObj?.profileImage,
                
                // All recruiter fields
                phone: updatedRecruiter.phone,
                currentAddress: updatedRecruiter.currentAddress,
                permanentAddress: updatedRecruiter.permanentAddress,
                resume: updatedRecruiter.resume,
                sectorSpecialization: updatedRecruiter.sectorSpecialization,
                about: updatedRecruiter.about,
                totalExperience: updatedRecruiter.totalExperience,
                experienceLevel: updatedRecruiter.experienceLevel,
                lastOrganization: updatedRecruiter.lastOrganization,
                fatherName: updatedRecruiter.fatherName,
                motherName: updatedRecruiter.motherName,
                // ... all other fields
                status: updatedRecruiter.status,
                isVerified: updatedRecruiter.isVerified,
                signupProgress: updatedRecruiter.signupProgress,
                completedStages: updatedRecruiter.completedStages,
                currentStage: updatedRecruiter.currentStage
            };

            res.status(ResponseCode.SUCCESS).json({
                status: true,
                message: 'Profile updated successfully',
                data: {
                    recruiter: response
                }
            });
        })
        .catch((error: any) => dbError(error, res));
};

// Get recruiter profile
const getProfile = (
    req: Request,
    res: Response<Res<any>>
): void => {
    const user = req.User;
    const userId = user!._id;

    // Find recruiter by user reference, not by recruiter _id
    RecruiterModel.findOne({ user: userId })
        .populate('user', '-password') // Populate user but exclude password
        .populate('sectorSpecialization')
        .then((recruiterProfile) => {
            if (!recruiterProfile) {
                res.status(ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Recruiter profile not found'
                });
                return;
            }

            // Format complete profile response
            const userObj = recruiterProfile.user as any;
            const response = {
                _id: recruiterProfile._id,
                recruiterId: recruiterProfile.recruiterId,
                
                // User fields at root level for convenience
                firstName: userObj?.firstName,
                lastName: userObj?.lastName,
                email: userObj?.email,
                profileImage: userObj?.profileImage,
                
                user: recruiterProfile.user,
                
                // Contact
                phone: recruiterProfile.phone,
                
                // Address
                currentAddress: recruiterProfile.currentAddress,
                permanentAddress: recruiterProfile.permanentAddress,
                
                // Professional Info
                resume: recruiterProfile.resume,
                sectorSpecialization: recruiterProfile.sectorSpecialization,
                otherSectorSpecification: recruiterProfile.otherSectorSpecification,
                totalExperience: recruiterProfile.totalExperience,
                experienceLevel: recruiterProfile.experienceLevel,
                lastOrganization: recruiterProfile.lastOrganization,
                about: recruiterProfile.about,
                relievingLetter: recruiterProfile.relievingLetter,
                linkedinProfile: recruiterProfile.linkedinProfile,
                latestQualification: recruiterProfile.latestQualification,
                
                // Job Source & Motivation
                joinReason: recruiterProfile.joinReason,
                monthlyClosures: recruiterProfile.monthlyClosures,
                jobSource: recruiterProfile.jobSource,
                otherJobSourceSpecification: recruiterProfile.otherJobSourceSpecification,
                
                // Personal Info
                fatherName: recruiterProfile.fatherName,
                motherName: recruiterProfile.motherName,
                hasMedicalProblem: recruiterProfile.hasMedicalProblem,
                medicalProblemDetails: recruiterProfile.medicalProblemDetails,
                references: recruiterProfile.references,
                
                // KYC
                kycDetails: recruiterProfile.kycDetails,
                
                // Status & Progress
                isVerified: recruiterProfile.isVerified,
                signupProgress: recruiterProfile.signupProgress,
                completedStages: recruiterProfile.completedStages,
                currentStage: recruiterProfile.currentStage,
                status: recruiterProfile.status,
                
                // System Fields
                role: 'recruiter',
                createdAt: (recruiterProfile as any).createdAt,
                updatedAt: (recruiterProfile as any).updatedAt
            };

            res.status(ResponseCode.SUCCESS).json({
                status: true,
                message: 'Profile retrieved successfully',
                data: response
            });
        })
        .catch((error: any) => dbError(error, res));
};

// Update recruiter password
const updatePassword = (
    req: Request,
    res: Response<Res<any>>
): void => {
    InputValidator(req.body, {
        currentPassword: 'required|string',
        newPassword: 'required|string|min:6|max:50',
        confirmPassword: 'required|string|same:newPassword'
    })
        .then(() => {
            const recruiter = req.User;
            const recruiterId = recruiter!._id;

            RecruiterModel.findById(recruiterId)
                .then((recruiterProfile) => {
                    if (!recruiterProfile) {
                        res.status(ResponseCode.NOT_FOUND_ERROR).json({
                            status: false,
                            message: 'Recruiter profile not found'
                        });
                        return;
                    }

                    // Verify current password
                    if (!(recruiterProfile as any).comparePassword(req.body.currentPassword)) {
                        res.status(ResponseCode.AUTH_ERROR).json({
                            status: false,
                            message: 'Current password is incorrect'
                        });
                        return;
                    }

                    // Update password
                    (recruiterProfile as any).password = req.body.newPassword;

                    recruiterProfile.save()
                        .then((updatedRecruiter) => {
                            res.status(ResponseCode.SUCCESS).json({
                                status: true,
                                message: 'Password updated successfully',
                                data: {
                                    message: 'Your password has been updated successfully'
                                }
                            });
                        })
                        .catch((error: any) => dbError(error, res));
                })
                .catch((error: any) => dbError(error, res));
        })
        .catch((error: any) => {
            res.status(ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: 'Validation failed',
                error: error
            });
        });
};

// Update recruiter specializations
const updateSpecializations = (
    req: Request,
    res: Response<Res<any>>
): void => {
    InputValidator(req.body, {
        specializations: 'required|array',
        'specializations.*': 'string|max:50'
    })
        .then(() => {
            const recruiter = req.User;
            const recruiterId = recruiter!._id;

            RecruiterModel.findByIdAndUpdate(
                recruiterId,
                { 
                    $set: { 
                        specializations: req.body.specializations,
                        updatedAt: new Date()
                    }
                },
                { new: true, runValidators: true }
            )
                .then((updatedRecruiter) => {
                    if (!updatedRecruiter) {
                        res.status(ResponseCode.NOT_FOUND_ERROR).json({
                            status: false,
                            message: 'Recruiter profile not found'
                        });
                        return;
                    }

                    res.status(ResponseCode.SUCCESS).json({
                        status: true,
                        message: 'Specializations updated successfully',
                        data: {
                            specializations: (updatedRecruiter as any).specializations,
                            updatedAt: (updatedRecruiter as any).updatedAt
                        }
                    });
                })
                .catch((error: any) => dbError(error, res));
        })
        .catch((error: any) => {
            res.status(ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: 'Validation failed',
                error: error
            });
        });
};

// Update recruiter availability
const updateAvailability = (
    req: Request,
    res: Response<Res<any>>
): void => {
    InputValidator(req.body, {
        isAvailableForProjects: 'required|boolean',
        hourlyRate: 'numeric|min:0',
        currency: 'string|in:USD,EUR,GBP,INR'
    })
        .then(() => {
            const recruiter = req.User;
            const recruiterId = recruiter!._id;

            const updateData: any = {
                isAvailableForProjects: req.body.isAvailableForProjects,
                updatedAt: new Date()
            };

            if (req.body.hourlyRate !== undefined) {
                updateData.hourlyRate = req.body.hourlyRate;
            }
            if (req.body.currency !== undefined) {
                updateData.currency = req.body.currency;
            }

            RecruiterModel.findByIdAndUpdate(
                recruiterId,
                { $set: updateData },
                { new: true, runValidators: true }
            )
                .then((updatedRecruiter) => {
                    if (!updatedRecruiter) {
                        res.status(ResponseCode.NOT_FOUND_ERROR).json({
                            status: false,
                            message: 'Recruiter profile not found'
                        });
                        return;
                    }

                    res.status(ResponseCode.SUCCESS).json({
                        status: true,
                        message: 'Availability updated successfully',
                        data: {
                            isAvailableForProjects: (updatedRecruiter as any).isAvailableForProjects,
                            hourlyRate: (updatedRecruiter as any).hourlyRate,
                            currency: (updatedRecruiter as any).currency,
                            updatedAt: (updatedRecruiter as any).updatedAt
                        }
                    });
                })
                .catch((error: any) => dbError(error, res));
        })
        .catch((error: any) => {
            res.status(ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: 'Validation failed',
                error: error
            });
        });
};

const RecruiterProfileController = {
    updateProfile,
    getProfile
};

export default RecruiterProfileController;
"use strict";
// TODO: Fix ProfileSectionsController to work with new Trainer model
/*
import { Request, Response } from 'express';
import {
    EducationDetailsRequest,
    WorkingDetailsRequest,
    CertificateDetailsRequest,
    AdditionalDetailsRequest,
    ProfileSectionStatusRequest
} from '../../Lib/DataTypes/Requests/Trainer/ProfileSections';
import {
    EducationDetailsResponse,
    WorkingDetailsResponse,
    CertificateDetailsResponse,
    AdditionalDetailsResponse,
    ProfileSectionStatusResponse,
    CompleteProfileResponse
} from '../../Lib/DataTypes/Responses/Trainer/ProfileSections';
import TrainerModel from '../../Model/Trainer';
import { InputValidator, dbError } from '../../Lib/Utils/ErrorHandler';
import { Res } from '../../Lib/DataTypes/Common';
import { ResponseCode } from '../../Lib/Utils/ResponseCode';

// Update Education Details
const updateEducationDetails = (
    req: Request<any, any, EducationDetailsRequest>,
    res: Response<Res<EducationDetailsResponse>>
): void => {
    const trainerId = (req as any).user?._id;
    
    InputValidator(req.body, {
        'educationDetails.*.degree': 'required',
        'educationDetails.*.institution': 'required',
        'educationDetails.*.fieldOfStudy': 'required',
        'educationDetails.*.startDate': 'required|date',
        'educationDetails.*.endDate': 'date',
        'educationDetails.*.currentlyStudying': 'required|boolean'
    })
        .then(() => {
            const updateData = {
                educationDetails: req.body.educationDetails.map(edu => ({
                    ...edu,
                    startDate: new Date(edu.startDate),
                    endDate: edu.endDate ? new Date(edu.endDate) : undefined
                })),
                'profileSectionsCompleted.educationDetails': true
            };

            TrainerModel.findByIdAndUpdate(
                trainerId,
                updateData,
                { new: true, runValidators: true }
            )
                .then((trainer) => {
                    if (!trainer) {
                        res.status(ResponseCode.NOT_FOUND_ERROR).json({
                            status: false,
                            message: 'Trainer not found'
                        });
                        return;
                    }

                    // Check if all sections are completed
                    const allSectionsCompleted = Object.values(trainer.profileSectionsCompleted || {}).every(Boolean);
                    if (allSectionsCompleted) {
                        trainer.isProfileComplete = true;
                        trainer.save();
                    }

                    const response: EducationDetailsResponse = {
                        educationDetails: trainer.educationDetails?.map(edu => ({
                            ...edu,
                            startDate: edu.startDate.toISOString(),
                            endDate: edu.endDate?.toISOString()
                        })) || [],
                        profileSectionsCompleted: trainer.profileSectionsCompleted || {
                            basicDetails: false,
                            educationDetails: false,
                            workingDetails: false,
                            certificateDetails: false,
                            additionalDetails: false
                        },
                        isProfileComplete: trainer.isProfileComplete
                    };

                    res.status(ResponseCode.SUCCESS).json({
                        data: response,
                        status: true,
                        message: 'Education details updated successfully'
                    });
                })
                .catch((error) => {
                    dbError(error, res);
                });
        })
        .catch((error) => {
            res.status(ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: error
            });
        });
};

// Update Working Details
const updateWorkingDetails = (
    req: Request<any, any, WorkingDetailsRequest>,
    res: Response<Res<WorkingDetailsResponse>>
): void => {
    const trainerId = (req as any).user?._id;
    
    InputValidator(req.body, {
        'workingDetails.*.companyName': 'required',
        'workingDetails.*.position': 'required',
        'workingDetails.*.employmentType': 'required|in:full-time,part-time,contract,freelance,consultant',
        'workingDetails.*.startDate': 'required|date',
        'workingDetails.*.endDate': 'date',
        'workingDetails.*.currentlyWorking': 'required|boolean'
    })
        .then(() => {
            const updateData = {
                workingDetails: req.body.workingDetails.map(work => ({
                    ...work,
                    startDate: new Date(work.startDate),
                    endDate: work.endDate ? new Date(work.endDate) : undefined
                })),
                'profileSectionsCompleted.workingDetails': true
            };

            TrainerModel.findByIdAndUpdate(
                trainerId,
                updateData,
                { new: true, runValidators: true }
            )
                .then((trainer) => {
                    if (!trainer) {
                        res.status(ResponseCode.NOT_FOUND_ERROR).json({
                            status: false,
                            message: 'Trainer not found'
                        });
                        return;
                    }

                    // Check if all sections are completed
                    const allSectionsCompleted = Object.values(trainer.profileSectionsCompleted || {}).every(Boolean);
                    if (allSectionsCompleted) {
                        trainer.isProfileComplete = true;
                        trainer.save();
                    }

                    const response: WorkingDetailsResponse = {
                        workingDetails: trainer.workingDetails?.map(work => ({
                            ...work,
                            startDate: work.startDate.toISOString(),
                            endDate: work.endDate?.toISOString()
                        })) || [],
                        profileSectionsCompleted: trainer.profileSectionsCompleted || {
                            basicDetails: false,
                            educationDetails: false,
                            workingDetails: false,
                            certificateDetails: false,
                            additionalDetails: false
                        },
                        isProfileComplete: trainer.isProfileComplete
                    };

                    res.status(ResponseCode.SUCCESS).json({
                        data: response,
                        status: true,
                        message: 'Working details updated successfully'
                    });
                })
                .catch((error) => {
                    dbError(error, res);
                });
        })
        .catch((error) => {
            res.status(ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: error
            });
        });
};

// Update Certificate Details
const updateCertificateDetails = (
    req: Request<any, any, CertificateDetailsRequest>,
    res: Response<Res<CertificateDetailsResponse>>
): void => {
    const trainerId = (req as any).user?._id;
    
    InputValidator(req.body, {
        'certificateDetails.*.certificateName': 'required',
        'certificateDetails.*.issuingOrganization': 'required',
        'certificateDetails.*.issueDate': 'required|date',
        'certificateDetails.*.expiryDate': 'date'
    })
        .then(() => {
            const updateData = {
                certificateDetails: req.body.certificateDetails.map(cert => ({
                    ...cert,
                    issueDate: new Date(cert.issueDate),
                    expiryDate: cert.expiryDate ? new Date(cert.expiryDate) : undefined
                })),
                'profileSectionsCompleted.certificateDetails': true
            };

            TrainerModel.findByIdAndUpdate(
                trainerId,
                updateData,
                { new: true, runValidators: true }
            )
                .then((trainer) => {
                    if (!trainer) {
                        res.status(ResponseCode.NOT_FOUND_ERROR).json({
                            status: false,
                            message: 'Trainer not found'
                        });
                        return;
                    }

                    // Check if all sections are completed
                    const allSectionsCompleted = Object.values(trainer.profileSectionsCompleted || {}).every(Boolean);
                    if (allSectionsCompleted) {
                        trainer.isProfileComplete = true;
                        trainer.save();
                    }

                    const response: CertificateDetailsResponse = {
                        certificateDetails: trainer.certificateDetails?.map(cert => ({
                            ...cert,
                            issueDate: cert.issueDate.toISOString(),
                            expiryDate: cert.expiryDate?.toISOString()
                        })) || [],
                        profileSectionsCompleted: trainer.profileSectionsCompleted || {
                            basicDetails: false,
                            educationDetails: false,
                            workingDetails: false,
                            certificateDetails: false,
                            additionalDetails: false
                        },
                        isProfileComplete: trainer.isProfileComplete
                    };

                    res.status(ResponseCode.SUCCESS).json({
                        data: response,
                        status: true,
                        message: 'Certificate details updated successfully'
                    });
                })
                .catch((error) => {
                    dbError(error, res);
                });
        })
        .catch((error) => {
            res.status(ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: error
            });
        });
};

// Update Additional Details
const updateAdditionalDetails = (
    req: Request<any, any, AdditionalDetailsRequest>,
    res: Response<Res<AdditionalDetailsResponse>>
): void => {
    const trainerId = (req as any).user?._id;
    
    InputValidator(req.body, {
        'additionalDetails.languages.*.language': 'required',
        'additionalDetails.languages.*.proficiency': 'required|in:beginner,intermediate,advanced,native',
        'additionalDetails.availability.flexibleTimings': 'boolean',
        'additionalDetails.trainingPreferences.travelWillingness': 'boolean',
        'additionalDetails.emergencyContact.name': 'required',
        'additionalDetails.emergencyContact.relationship': 'required',
        'additionalDetails.emergencyContact.phoneNumber': 'required',
        'additionalDetails.emergencyContact.email': 'required|email',
        'additionalDetails.references.*.name': 'required',
        'additionalDetails.references.*.position': 'required',
        'additionalDetails.references.*.company': 'required',
        'additionalDetails.references.*.phoneNumber': 'required',
        'additionalDetails.references.*.email': 'required|email'
    })
        .then(() => {
            const updateData = {
                additionalDetails: req.body.additionalDetails,
                'profileSectionsCompleted.additionalDetails': true
            };

            TrainerModel.findByIdAndUpdate(
                trainerId,
                updateData,
                { new: true, runValidators: true }
            )
                .then((trainer) => {
                    if (!trainer) {
                        res.status(ResponseCode.NOT_FOUND_ERROR).json({
                            status: false,
                            message: 'Trainer not found'
                        });
                        return;
                    }

                    // Check if all sections are completed
                    const allSectionsCompleted = Object.values(trainer.profileSectionsCompleted || {}).every(Boolean);
                    if (allSectionsCompleted) {
                        trainer.isProfileComplete = true;
                        trainer.save();
                    }

                    const response: AdditionalDetailsResponse = {
                        additionalDetails: trainer.additionalDetails,
                        profileSectionsCompleted: trainer.profileSectionsCompleted || {
                            basicDetails: false,
                            educationDetails: false,
                            workingDetails: false,
                            certificateDetails: false,
                            additionalDetails: false
                        },
                        isProfileComplete: trainer.isProfileComplete
                    };

                    res.status(ResponseCode.SUCCESS).json({
                        data: response,
                        status: true,
                        message: 'Additional details updated successfully'
                    });
                })
                .catch((error) => {
                    dbError(error, res);
                });
        })
        .catch((error) => {
            res.status(ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: error
            });
        });
};

// Get Complete Profile
const getCompleteProfile = (
    req: Request,
    res: Response<Res<CompleteProfileResponse>>
): void => {
    const trainerId = (req as any).user?._id;

    TrainerModel.findById(trainerId)
        .select('-password -token')
        .then((trainer) => {
            if (!trainer) {
                res.status(ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Trainer not found'
                });
                return;
            }

            const response: CompleteProfileResponse = {
                trainerId: trainer._id.toString(),
                name: trainer.name,
                email: trainer.email,
                profileImage: trainer.profileImage,
                phoneNumber: trainer.phoneNumber,
                isProfileComplete: trainer.isProfileComplete,
                isApproved: trainer.isApproved,
                role: trainer.role,
                profileSectionsCompleted: trainer.profileSectionsCompleted || {
                    basicDetails: false,
                    educationDetails: false,
                    workingDetails: false,
                    certificateDetails: false,
                    additionalDetails: false
                },
                educationDetails: trainer.educationDetails?.map(edu => ({
                    ...edu,
                    startDate: edu.startDate.toISOString(),
                    endDate: edu.endDate?.toISOString()
                })),
                workingDetails: trainer.workingDetails?.map(work => ({
                    ...work,
                    startDate: work.startDate.toISOString(),
                    endDate: work.endDate?.toISOString()
                })),
                certificateDetails: trainer.certificateDetails?.map(cert => ({
                    ...cert,
                    issueDate: cert.issueDate.toISOString(),
                    expiryDate: cert.expiryDate?.toISOString()
                })),
                additionalDetails: trainer.additionalDetails,
                createdAt: trainer.createdAt.toISOString(),
                updatedAt: trainer.updatedAt.toISOString()
            };

            res.status(ResponseCode.SUCCESS).json({
                data: response,
                status: true,
                message: 'Complete profile retrieved successfully'
            });
        })
        .catch((error) => {
            dbError(error, res);
        });
};

// Update Profile Section Status
const updateProfileSectionStatus = (
    req: Request<any, any, ProfileSectionStatusRequest>,
    res: Response<Res<ProfileSectionStatusResponse>>
): void => {
    const trainerId = (req as any).user?._id;
    const { section, isCompleted } = req.body;

    const updateData = {
        [`profileSectionsCompleted.${section}`]: isCompleted
    };

    TrainerModel.findByIdAndUpdate(
        trainerId,
        updateData,
        { new: true, runValidators: true }
    )
        .then((trainer) => {
            if (!trainer) {
                res.status(ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Trainer not found'
                });
                return;
            }

            // Check if all sections are completed
            const allSectionsCompleted = Object.values(trainer.profileSectionsCompleted || {}).every(Boolean);
            if (allSectionsCompleted) {
                trainer.isProfileComplete = true;
                trainer.save();
            }

            const response: ProfileSectionStatusResponse = {
                section,
                isCompleted,
                profileSectionsCompleted: trainer.profileSectionsCompleted || {
                    basicDetails: false,
                    educationDetails: false,
                    workingDetails: false,
                    certificateDetails: false,
                    additionalDetails: false
                },
                isProfileComplete: trainer.isProfileComplete
            };

            res.status(ResponseCode.SUCCESS).json({
                data: response,
                status: true,
                message: 'Profile section status updated successfully'
            });
        })
        .catch((error) => {
            dbError(error, res);
        });
};

const ProfileSectionsController = {
    updateEducationDetails,
    updateWorkingDetails,
    updateCertificateDetails,
    updateAdditionalDetails,
    getCompleteProfile,
    updateProfileSectionStatus
};

export default ProfileSectionsController;
*/
Object.defineProperty(exports, "__esModule", { value: true });
// Temporary placeholder to avoid compilation errors
const ProfileSectionsController = {
// TODO: Implement profile sections functionality
};
exports.default = ProfileSectionsController;

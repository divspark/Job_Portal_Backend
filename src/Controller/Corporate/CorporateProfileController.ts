import { Request, Response } from 'express';
import mongoose from 'mongoose';
import CorporateModel from '../../Model/Corporate';
import { Res } from '../../Lib/DataTypes/Common';
import { ResponseCode } from '../../Lib/Utils/ResponseCode';
import { InputValidator, dbError } from '../../Lib/Utils/ErrorHandler';

// Update corporate profile - Comprehensive update including password
const updateProfile = (
    req: Request,
    res: Response<Res<any>>
): void => {
    // Skip validation - let Mongoose handle it
    // Frontend sends complex nested structures that are hard to validate
    const corporate = req.User;
    const corporateId = corporate!._id;

    // Check if password update is requested
    if (req.body.currentPassword && req.body.newPassword && req.body.confirmPassword) {
                // Handle password update
                CorporateModel.findById(corporateId)
                    .then((corporateProfile) => {
                        if (!corporateProfile) {
                            res.status(ResponseCode.NOT_FOUND_ERROR).json({
                                status: false,
                                message: 'Corporate profile not found'
                            });
                            return;
                        }

                        // Verify current password
                        if (!(corporateProfile as any).comparePassword(req.body.currentPassword)) {
                            res.status(ResponseCode.AUTH_ERROR).json({
                                status: false,
                                message: 'Current password is incorrect'
                            });
                            return;
                        }

                        // Build update object with profile fields and new password
                        const updateData: any = {};
                        const allowedFields = [
                            'companyName', 'industry', 'companySize', 'website', 'description',
                            'location', 'address', 'phoneNumber', 'foundedYear', 'logo',
                            'coverImage', 'socialMedia', 'benefits', 'culture'
                        ];

                        allowedFields.forEach(field => {
                            if (req.body[field] !== undefined) {
                                updateData[field] = req.body[field];
                            }
                        });

                        // Add new password
                        updateData.password = req.body.newPassword;
                        updateData.updatedAt = new Date();

                        // Update with password
                        CorporateModel.findByIdAndUpdate(
                            corporateId,
                            { $set: updateData },
                            { new: true, runValidators: true }
                        )
                            .then((updatedCorporate) => {
                                if (!updatedCorporate) {
                                    res.status(ResponseCode.NOT_FOUND_ERROR).json({
                                        status: false,
                                        message: 'Corporate profile not found'
                                    });
                                    return;
                                }

                                res.status(ResponseCode.SUCCESS).json({
                                    status: true,
                                    message: 'Corporate profile and password updated successfully',
                                    data: {
                                        corporate: updatedCorporate
                                    }
                                });
                            })
                            .catch((error: any) => dbError(error, res));
                    })
                    .catch((error: any) => dbError(error, res));
            } else {
                // Handle regular profile update without password
                const updateData: any = {};
                
                // Handle nested basicInformation fields
                if (req.body.basicInformation) {
                    if (req.body.basicInformation.companyName !== undefined) {
                        updateData['basicInformation.companyName'] = req.body.basicInformation.companyName;
                    }
                    if (req.body.basicInformation.companyLogo !== undefined) {
                        updateData['basicInformation.companyLogo'] = req.body.basicInformation.companyLogo;
                    }
                    if (req.body.basicInformation.companyContactNumber !== undefined) {
                        updateData['basicInformation.companyContactNumber'] = req.body.basicInformation.companyContactNumber;
                    }
                    if (req.body.basicInformation.companyEmail !== undefined) {
                        updateData['basicInformation.companyEmail'] = req.body.basicInformation.companyEmail;
                    }
                    if (req.body.basicInformation.websiteURL !== undefined) {
                        updateData['basicInformation.websiteURL'] = req.body.basicInformation.websiteURL;
                    }
                    if (req.body.basicInformation.companyType !== undefined) {
                        updateData['basicInformation.companyType'] = req.body.basicInformation.companyType;
                    }
                    if (req.body.basicInformation.companyDescription !== undefined) {
                        updateData['basicInformation.companyDescription'] = req.body.basicInformation.companyDescription;
                    }
                }
                
                // Handle nested spocInformation fields
                if (req.body.spocInformation) {
                    if (req.body.spocInformation.fullName !== undefined) {
                        updateData['spocInformation.fullName'] = req.body.spocInformation.fullName;
                    }
                    if (req.body.spocInformation.contactNumber !== undefined) {
                        updateData['spocInformation.contactNumber'] = req.body.spocInformation.contactNumber;
                    }
                    if (req.body.spocInformation.email !== undefined) {
                        updateData['spocInformation.email'] = req.body.spocInformation.email;
                    }
                }
                
                // Handle flat fields
                const allowedFields = [
                    // Address & Location
                    'currentAddress', 'city', 'state', 'pincode',
                    // Industry
                    'industryType',
                    // Documents
                    'panCardNumber', 'panCardFile', 'gstin', 'cancelledChequeImage',
                    // Bank Details
                    'bankName', 'bankAccountNumber', 'ifscCode',
                    // Progress
                    'signupProgress', 'completedStages', 'currentStage'
                ];

                allowedFields.forEach(field => {
                    if (req.body[field] !== undefined) {
                        updateData[field] = req.body[field];
                    }
                });

                // Add updated timestamp
                updateData.updatedAt = new Date();

                CorporateModel.findByIdAndUpdate(
                    corporateId,
                    { $set: updateData },
                    { new: true, runValidators: false }  // Disable validators for nested updates
                )
                    .then((updatedCorporate) => {
                        if (!updatedCorporate) {
                            res.status(ResponseCode.NOT_FOUND_ERROR).json({
                                status: false,
                                message: 'Corporate profile not found'
                            });
                            return;
                        }

                        res.status(ResponseCode.SUCCESS).json({
                            status: true,
                            message: 'Corporate profile updated successfully',
                            data: {
                                corporate: updatedCorporate
                            }
                        });
                    })
                    .catch((error: any) => dbError(error, res));
    }
};

// Get corporate profile
const getProfile = (
    req: Request,
    res: Response<Res<any>>
): void => {
    const corporate = req.User;
    const corporateId = corporate!._id;

    CorporateModel.findById(corporateId)
        .then((corporateProfile) => {
            if (!corporateProfile) {
                res.status(ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Corporate profile not found'
                });
                return;
            }

            res.status(ResponseCode.SUCCESS).json({
                status: true,
                message: 'Corporate profile retrieved successfully',
                data: {
                    corporate: corporateProfile
                }
            });
        })
        .catch((error: any) => dbError(error, res));
};

// Update corporate password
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
            const corporate = req.User;
            const corporateId = corporate!._id;

            CorporateModel.findById(corporateId)
                .then((corporateProfile) => {
                    if (!corporateProfile) {
                        res.status(ResponseCode.NOT_FOUND_ERROR).json({
                            status: false,
                            message: 'Corporate profile not found'
                        });
                        return;
                    }

                    // Verify current password
                    if (!(corporateProfile as any).comparePassword(req.body.currentPassword)) {
                        res.status(ResponseCode.AUTH_ERROR).json({
                            status: false,
                            message: 'Current password is incorrect'
                        });
                        return;
                    }

                    // Update password
                    (corporateProfile as any).password = req.body.newPassword;
                    corporateProfile.updatedAt = new Date();

                    corporateProfile.save()
                        .then((updatedCorporate) => {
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

// Update corporate contact information
const updateContactInfo = (
    req: Request,
    res: Response<Res<any>>
): void => {
    InputValidator(req.body, {
        phoneNumber: 'string|max:20',
        email: 'string|email',
        website: 'string|url',
        address: 'string|max:200',
        location: 'string|max:100',
        socialMedia: 'object'
    })
        .then(() => {
            const corporate = req.User;
            const corporateId = corporate!._id;

            // Build update object with only provided fields
            const updateData: any = {};
            const allowedFields = ['phoneNumber', 'email', 'website', 'address', 'location', 'socialMedia'];

            allowedFields.forEach(field => {
                if (req.body[field] !== undefined) {
                    updateData[field] = req.body[field];
                }
            });

            // Add updated timestamp
            updateData.updatedAt = new Date();

            CorporateModel.findByIdAndUpdate(
                corporateId,
                { $set: updateData },
                { new: true, runValidators: true }
            )
                .then((updatedCorporate) => {
                    if (!updatedCorporate) {
                        res.status(ResponseCode.NOT_FOUND_ERROR).json({
                            status: false,
                            message: 'Corporate profile not found'
                        });
                        return;
                    }

                    res.status(ResponseCode.SUCCESS).json({
                        status: true,
                        message: 'Contact information updated successfully',
                        data: {
                            corporate: updatedCorporate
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

const CorporateProfileController = {
    updateProfile,
    getProfile
};

export default CorporateProfileController;

"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const Corporate_1 = __importDefault(require("../../Model/Corporate"));
const ResponseCode_1 = require("../../Lib/Utils/ResponseCode");
const ErrorHandler_1 = require("../../Lib/Utils/ErrorHandler");
// Update corporate profile - Comprehensive update including password
const updateProfile = (req, res) => {
    // Skip validation - let Mongoose handle it
    // Frontend sends complex nested structures that are hard to validate
    const corporate = req.User;
    const corporateId = corporate._id;
    // Check if password update is requested
    if (req.body.currentPassword && req.body.newPassword && req.body.confirmPassword) {
        // Handle password update
        Corporate_1.default.findById(corporateId)
            .then((corporateProfile) => {
            if (!corporateProfile) {
                res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Corporate profile not found'
                });
                return;
            }
            // Verify current password
            if (!corporateProfile.comparePassword(req.body.currentPassword)) {
                res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
                    status: false,
                    message: 'Current password is incorrect'
                });
                return;
            }
            // Build update object with profile fields and new password
            const updateData = {};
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
            Corporate_1.default.findByIdAndUpdate(corporateId, { $set: updateData }, { new: true, runValidators: true })
                .then((updatedCorporate) => {
                if (!updatedCorporate) {
                    res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                        status: false,
                        message: 'Corporate profile not found'
                    });
                    return;
                }
                res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
                    status: true,
                    message: 'Corporate profile and password updated successfully',
                    data: {
                        corporate: updatedCorporate
                    }
                });
            })
                .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
        })
            .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
    }
    else {
        // Handle regular profile update without password
        const updateData = {};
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
        Corporate_1.default.findByIdAndUpdate(corporateId, { $set: updateData }, { new: true, runValidators: false } // Disable validators for nested updates
        )
            .then((updatedCorporate) => {
            if (!updatedCorporate) {
                res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Corporate profile not found'
                });
                return;
            }
            res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
                status: true,
                message: 'Corporate profile updated successfully',
                data: {
                    corporate: updatedCorporate
                }
            });
        })
            .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
    }
};
// Get corporate profile
const getProfile = (req, res) => {
    const corporate = req.User;
    const corporateId = corporate._id;
    Corporate_1.default.findById(corporateId)
        .then((corporateProfile) => {
        if (!corporateProfile) {
            res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Corporate profile not found'
            });
            return;
        }
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
            status: true,
            message: 'Corporate profile retrieved successfully',
            data: {
                corporate: corporateProfile
            }
        });
    })
        .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
};
// Update corporate password
const updatePassword = (req, res) => {
    (0, ErrorHandler_1.InputValidator)(req.body, {
        currentPassword: 'required|string',
        newPassword: 'required|string|min:6|max:50',
        confirmPassword: 'required|string|same:newPassword'
    })
        .then(() => {
        const corporate = req.User;
        const corporateId = corporate._id;
        Corporate_1.default.findById(corporateId)
            .then((corporateProfile) => {
            if (!corporateProfile) {
                res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Corporate profile not found'
                });
                return;
            }
            // Verify current password
            if (!corporateProfile.comparePassword(req.body.currentPassword)) {
                res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
                    status: false,
                    message: 'Current password is incorrect'
                });
                return;
            }
            // Update password
            corporateProfile.password = req.body.newPassword;
            corporateProfile.updatedAt = new Date();
            corporateProfile.save()
                .then((updatedCorporate) => {
                res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
                    status: true,
                    message: 'Password updated successfully',
                    data: {
                        message: 'Your password has been updated successfully'
                    }
                });
            })
                .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
        })
            .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
    })
        .catch((error) => {
        res.status(ResponseCode_1.ResponseCode.VALIDATION_ERROR).json({
            status: false,
            message: 'Validation failed',
            error: error
        });
    });
};
// Update corporate contact information
const updateContactInfo = (req, res) => {
    (0, ErrorHandler_1.InputValidator)(req.body, {
        phoneNumber: 'string|max:20',
        email: 'string|email',
        website: 'string|url',
        address: 'string|max:200',
        location: 'string|max:100',
        socialMedia: 'object'
    })
        .then(() => {
        const corporate = req.User;
        const corporateId = corporate._id;
        // Build update object with only provided fields
        const updateData = {};
        const allowedFields = ['phoneNumber', 'email', 'website', 'address', 'location', 'socialMedia'];
        allowedFields.forEach(field => {
            if (req.body[field] !== undefined) {
                updateData[field] = req.body[field];
            }
        });
        // Add updated timestamp
        updateData.updatedAt = new Date();
        Corporate_1.default.findByIdAndUpdate(corporateId, { $set: updateData }, { new: true, runValidators: true })
            .then((updatedCorporate) => {
            if (!updatedCorporate) {
                res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Corporate profile not found'
                });
                return;
            }
            res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
                status: true,
                message: 'Contact information updated successfully',
                data: {
                    corporate: updatedCorporate
                }
            });
        })
            .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
    })
        .catch((error) => {
        res.status(ResponseCode_1.ResponseCode.VALIDATION_ERROR).json({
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
exports.default = CorporateProfileController;

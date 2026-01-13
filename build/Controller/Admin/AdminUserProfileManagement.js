"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const ResponseCode_1 = require("../../Lib/Utils/ResponseCode");
const ErrorHandler_1 = require("../../Lib/Utils/ErrorHandler");
const User_1 = __importDefault(require("../../Model/User"));
const JobSeeker_1 = __importDefault(require("../../Model/JobSeeker"));
const Trainer_1 = __importDefault(require("../../Model/Trainer"));
const Recruiter_1 = __importDefault(require("../../Model/Recruiter"));
const Corporate_1 = __importDefault(require("../../Model/Corporate"));
// Get any user's profile by userId (Admin Management API)
const getUserProfile = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { userId } = req.params;
        const admin = req.User;
        // Verify admin has permission
        if (!admin || (admin.role !== 'admin' && admin.role !== 'super-admin')) {
            res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
                status: false,
                message: 'Admin access required'
            });
            return;
        }
        const userObjectId = new mongoose_1.default.Types.ObjectId(userId);
        // Try to find user in UserModel first (for admin/super-admin)
        const user = yield User_1.default.findById(userObjectId);
        if (user) {
            res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
                status: true,
                message: 'User profile retrieved successfully',
                data: {
                    user: {
                        _id: user._id,
                        firstName: user.firstName,
                        lastName: user.lastName,
                        email: user.email,
                        role: user.role,
                        profileImage: user.profileImage
                    }
                }
            });
            return;
        }
        // Try to find in specific role models
        const [jobSeeker, trainer, recruiter, corporate] = yield Promise.all([
            JobSeeker_1.default.findById(userObjectId),
            Trainer_1.default.findById(userObjectId),
            Recruiter_1.default.findById(userObjectId),
            Corporate_1.default.findById(userObjectId)
        ]);
        const foundUser = jobSeeker || trainer || recruiter || corporate;
        if (!foundUser) {
            res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'User not found'
            });
            return;
        }
        // For recruiters, we need to populate User model data and sector specialization
        let responseData = foundUser;
        if (recruiter && recruiter.user) {
            const userModel = yield User_1.default.findById(recruiter.user);
            if (userModel) {
                // Populate sector specialization details
                let populatedSectorSpecialization = [];
                if (recruiter.sectorSpecialization && recruiter.sectorSpecialization.length > 0) {
                    const SectorSpecializationModel = (yield Promise.resolve().then(() => __importStar(require('../../Model/SectorSpecialization')))).default;
                    populatedSectorSpecialization = yield SectorSpecializationModel.find({
                        _id: { $in: recruiter.sectorSpecialization }
                    }).select('_id name status');
                }
                responseData = Object.assign(Object.assign({}, foundUser.toObject()), { firstName: userModel.firstName, lastName: userModel.lastName, email: userModel.email, profileImage: userModel.profileImage, sectorSpecialization: populatedSectorSpecialization });
            }
        }
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
            status: true,
            message: 'User profile retrieved successfully',
            data: {
                user: responseData
            }
        });
    }
    catch (error) {
        console.error('Error in getUserProfile:', error);
        (0, ErrorHandler_1.dbError)(error, res);
    }
});
// Update any user's profile by userId (Admin Management API)
const updateUserProfile = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { userId } = req.params;
        const admin = req.User;
        // Verify admin has permission
        if (!admin || (admin.role !== 'admin' && admin.role !== 'super-admin')) {
            res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
                status: false,
                message: 'Admin access required'
            });
            return;
        }
        const userObjectId = new mongoose_1.default.Types.ObjectId(userId);
        // Try to find user in UserModel first (for admin/super-admin)
        const user = yield User_1.default.findById(userObjectId);
        if (user) {
            // Update UserModel (admin/super-admin)
            const updateData = {
                firstName: req.body.firstName,
                lastName: req.body.lastName,
                email: req.body.email,
                profileImage: req.body.profileImage
            };
            // Remove undefined values
            Object.keys(updateData).forEach(key => {
                if (updateData[key] === undefined) {
                    delete updateData[key];
                }
            });
            const updatedUser = yield User_1.default.findByIdAndUpdate(userObjectId, updateData, { new: true, runValidators: true });
            res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
                status: true,
                message: 'User profile updated successfully',
                data: {
                    user: updatedUser
                }
            });
            return;
        }
        // Try to find in specific role models
        const [jobSeeker, trainer, recruiter, corporate] = yield Promise.all([
            JobSeeker_1.default.findById(userObjectId),
            Trainer_1.default.findById(userObjectId),
            Recruiter_1.default.findById(userObjectId),
            Corporate_1.default.findById(userObjectId)
        ]);
        let updatedUser = null;
        if (jobSeeker) {
            const updateData = {};
            // Handle flat fields
            if (req.body.name !== undefined)
                updateData.name = req.body.name;
            if (req.body.email !== undefined)
                updateData.email = req.body.email;
            if (req.body.profilePicture !== undefined)
                updateData.profilePicture = req.body.profilePicture;
            if (req.body.dob !== undefined)
                updateData.dob = req.body.dob;
            if (req.body.about !== undefined)
                updateData.about = req.body.about;
            if (req.body.summary !== undefined)
                updateData.summary = req.body.summary;
            if (req.body.gender !== undefined)
                updateData.gender = req.body.gender;
            if (req.body.resume !== undefined)
                updateData.resume = req.body.resume;
            if (req.body.skills !== undefined)
                updateData.skills = req.body.skills;
            if (req.body.totalExperience !== undefined)
                updateData.totalExperience = req.body.totalExperience;
            if (req.body.currentSalary !== undefined)
                updateData.currentSalary = req.body.currentSalary;
            if (req.body.expectedSalary !== undefined)
                updateData.expectedSalary = req.body.expectedSalary;
            // Handle nested phone object
            if (req.body.phone) {
                if (req.body.phone.number !== undefined)
                    updateData['phone.number'] = req.body.phone.number;
                if (req.body.phone.countryCode !== undefined)
                    updateData['phone.countryCode'] = req.body.phone.countryCode;
            }
            // Handle nested address objects
            if (req.body.currentAddress) {
                if (req.body.currentAddress.address !== undefined)
                    updateData['currentAddress.address'] = req.body.currentAddress.address;
                if (req.body.currentAddress.city !== undefined)
                    updateData['currentAddress.city'] = req.body.currentAddress.city;
                if (req.body.currentAddress.state !== undefined)
                    updateData['currentAddress.state'] = req.body.currentAddress.state;
                if (req.body.currentAddress.pincode !== undefined)
                    updateData['currentAddress.pincode'] = req.body.currentAddress.pincode;
            }
            if (req.body.permanentAddress) {
                if (req.body.permanentAddress.address !== undefined)
                    updateData['permanentAddress.address'] = req.body.permanentAddress.address;
                if (req.body.permanentAddress.city !== undefined)
                    updateData['permanentAddress.city'] = req.body.permanentAddress.city;
                if (req.body.permanentAddress.state !== undefined)
                    updateData['permanentAddress.state'] = req.body.permanentAddress.state;
                if (req.body.permanentAddress.pincode !== undefined)
                    updateData['permanentAddress.pincode'] = req.body.permanentAddress.pincode;
            }
            // Handle arrays
            if (req.body.education !== undefined)
                updateData.education = req.body.education;
            if (req.body.experienceDetails !== undefined)
                updateData.experienceDetails = req.body.experienceDetails;
            if (req.body.certifications !== undefined)
                updateData.certifications = req.body.certifications;
            updateData.updatedAt = new Date();
            updatedUser = yield JobSeeker_1.default.findByIdAndUpdate(userObjectId, { $set: updateData }, { new: true, runValidators: false });
        }
        else if (trainer) {
            const updateData = {};
            // Handle flat fields
            if (req.body.name !== undefined)
                updateData.name = req.body.name;
            if (req.body.email !== undefined)
                updateData.email = req.body.email;
            if (req.body.profilePicture !== undefined)
                updateData.profilePicture = req.body.profilePicture;
            if (req.body.phoneNumber !== undefined)
                updateData.phoneNumber = req.body.phoneNumber;
            if (req.body.aboutMe !== undefined)
                updateData.aboutMe = req.body.aboutMe;
            if (req.body.currentAddress !== undefined)
                updateData.currentAddress = req.body.currentAddress;
            if (req.body.permanentAddress !== undefined)
                updateData.permanentAddress = req.body.permanentAddress;
            if (req.body.experience !== undefined)
                updateData.experience = req.body.experience;
            if (req.body.skills !== undefined)
                updateData.skills = req.body.skills;
            if (req.body.certifications !== undefined)
                updateData.certifications = req.body.certifications;
            if (req.body.education !== undefined)
                updateData.education = req.body.education;
            updateData.updatedAt = new Date();
            updatedUser = yield Trainer_1.default.findByIdAndUpdate(userObjectId, { $set: updateData }, { new: true, runValidators: false });
        }
        else if (recruiter) {
            const updateData = {};
            const userUpdateData = {};
            // Handle User model fields (firstName, lastName, email, profileImage)
            if (req.body.firstName !== undefined)
                userUpdateData.firstName = req.body.firstName;
            if (req.body.lastName !== undefined)
                userUpdateData.lastName = req.body.lastName;
            if (req.body.email !== undefined)
                userUpdateData.email = req.body.email;
            if (req.body.profileImage !== undefined)
                userUpdateData.profileImage = req.body.profileImage;
            // Handle Recruiter model fields
            if (req.body.about !== undefined)
                updateData.about = req.body.about;
            if (req.body.resume !== undefined)
                updateData.resume = req.body.resume;
            if (req.body.totalExperience !== undefined)
                updateData.totalExperience = req.body.totalExperience;
            if (req.body.linkedinProfile !== undefined)
                updateData.linkedinProfile = req.body.linkedinProfile;
            // Handle phone number object
            if (req.body.phone) {
                if (req.body.phone.number !== undefined)
                    updateData['phone.number'] = req.body.phone.number;
                if (req.body.phone.countryCode !== undefined)
                    updateData['phone.countryCode'] = req.body.phone.countryCode;
            }
            // Handle sector specialization
            if (req.body.sectorSpecialization !== undefined) {
                updateData.sectorSpecialization = req.body.sectorSpecialization;
            }
            // Handle last organization details
            if (req.body.lastOrganization) {
                if (req.body.lastOrganization.name !== undefined)
                    updateData['lastOrganization.name'] = req.body.lastOrganization.name;
                if (req.body.lastOrganization.position !== undefined)
                    updateData['lastOrganization.position'] = req.body.lastOrganization.position;
                if (req.body.lastOrganization.employmentType !== undefined)
                    updateData['lastOrganization.employmentType'] = req.body.lastOrganization.employmentType;
                if (req.body.lastOrganization.startYear !== undefined)
                    updateData['lastOrganization.startYear'] = req.body.lastOrganization.startYear;
            }
            // Handle personal details
            if (req.body.motherName !== undefined)
                updateData.motherName = req.body.motherName;
            if (req.body.fatherName !== undefined)
                updateData.fatherName = req.body.fatherName;
            if (req.body.monthlyClosures !== undefined)
                updateData.monthlyClosures = req.body.monthlyClosures;
            if (req.body.medicalProblemDetails !== undefined)
                updateData.medicalProblemDetails = req.body.medicalProblemDetails;
            if (req.body.joinReason !== undefined)
                updateData.joinReason = req.body.joinReason;
            if (req.body.jobSource !== undefined)
                updateData.jobSource = req.body.jobSource;
            if (req.body.hasMedicalProblem !== undefined)
                updateData.hasMedicalProblem = req.body.hasMedicalProblem;
            // Handle documents
            if (req.body.documents) {
                if (req.body.documents.resume !== undefined)
                    updateData.resume = req.body.documents.resume;
                if (req.body.documents.panCard !== undefined)
                    updateData['kycDetails.panDetails.image'] = req.body.documents.panCard;
                if (req.body.documents.aadharCard !== undefined)
                    updateData['kycDetails.aadharDetails.image'] = req.body.documents.aadharCard;
                if (req.body.documents.cancelledCheque !== undefined)
                    updateData['kycDetails.cancelChequeOrPassbookImage'] = req.body.documents.cancelledCheque;
                if (req.body.documents.relievingLetter !== undefined)
                    updateData.relievingLetter = req.body.documents.relievingLetter;
            }
            // Handle nested address objects using dot notation
            if (req.body.currentAddress) {
                if (req.body.currentAddress.address !== undefined)
                    updateData['currentAddress.address'] = req.body.currentAddress.address;
                if (req.body.currentAddress.city !== undefined)
                    updateData['currentAddress.city'] = req.body.currentAddress.city;
                if (req.body.currentAddress.state !== undefined)
                    updateData['currentAddress.state'] = req.body.currentAddress.state;
                if (req.body.currentAddress.pincode !== undefined)
                    updateData['currentAddress.pincode'] = req.body.currentAddress.pincode;
            }
            if (req.body.permanentAddress) {
                if (req.body.permanentAddress.address !== undefined)
                    updateData['permanentAddress.address'] = req.body.permanentAddress.address;
                if (req.body.permanentAddress.city !== undefined)
                    updateData['permanentAddress.city'] = req.body.permanentAddress.city;
                if (req.body.permanentAddress.state !== undefined)
                    updateData['permanentAddress.state'] = req.body.permanentAddress.state;
                if (req.body.permanentAddress.pincode !== undefined)
                    updateData['permanentAddress.pincode'] = req.body.permanentAddress.pincode;
            }
            // Handle nested KYC details using dot notation
            if (req.body.kycDetails) {
                if (req.body.kycDetails.panDetails) {
                    if (req.body.kycDetails.panDetails.number !== undefined)
                        updateData['kycDetails.panDetails.number'] = req.body.kycDetails.panDetails.number;
                    if (req.body.kycDetails.panDetails.image !== undefined)
                        updateData['kycDetails.panDetails.image'] = req.body.kycDetails.panDetails.image;
                }
                if (req.body.kycDetails.aadharDetails) {
                    if (req.body.kycDetails.aadharDetails.number !== undefined)
                        updateData['kycDetails.aadharDetails.number'] = req.body.kycDetails.aadharDetails.number;
                    if (req.body.kycDetails.aadharDetails.image !== undefined)
                        updateData['kycDetails.aadharDetails.image'] = req.body.kycDetails.aadharDetails.image;
                }
                if (req.body.kycDetails.bankDetails) {
                    if (req.body.kycDetails.bankDetails.accountNumber !== undefined)
                        updateData['kycDetails.bankDetails.accountNumber'] = req.body.kycDetails.bankDetails.accountNumber;
                    if (req.body.kycDetails.bankDetails.accountHolderName !== undefined)
                        updateData['kycDetails.bankDetails.accountHolderName'] = req.body.kycDetails.bankDetails.accountHolderName;
                    if (req.body.kycDetails.bankDetails.bankName !== undefined)
                        updateData['kycDetails.bankDetails.bankName'] = req.body.kycDetails.bankDetails.bankName;
                    if (req.body.kycDetails.bankDetails.ifscCode !== undefined)
                        updateData['kycDetails.bankDetails.ifscCode'] = req.body.kycDetails.bankDetails.ifscCode;
                    if (req.body.kycDetails.bankDetails.accountType !== undefined)
                        updateData['kycDetails.bankDetails.accountType'] = req.body.kycDetails.bankDetails.accountType;
                }
                if (req.body.kycDetails.cancelChequeOrPassbookImage !== undefined) {
                    updateData['kycDetails.cancelChequeOrPassbookImage'] = req.body.kycDetails.cancelChequeOrPassbookImage;
                }
            }
            // Handle arrays
            if (req.body.references !== undefined)
                updateData.references = req.body.references;
            if (req.body.experienceLevel !== undefined)
                updateData.experienceLevel = req.body.experienceLevel;
            updateData.updatedAt = new Date();
            userUpdateData.updatedAt = new Date();
            // Update both User and Recruiter models
            const [updatedUserModel, updatedRecruiterModel] = yield Promise.all([
                (userUpdateData.firstName || userUpdateData.lastName || userUpdateData.email || userUpdateData.profileImage) ? User_1.default.findByIdAndUpdate(recruiter.user, { $set: userUpdateData }, { new: true, runValidators: false }) : Promise.resolve(null),
                Recruiter_1.default.findByIdAndUpdate(userObjectId, { $set: updateData }, { new: true, runValidators: false })
            ]);
            updatedUser = updatedRecruiterModel;
        }
        else if (corporate) {
            const updateData = {};
            // Handle nested basicInformation fields using dot notation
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
            // Handle nested spocInformation fields using dot notation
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
            // Handle companyDetails fields using dot notation
            if (req.body.companyDetails) {
                if (req.body.companyDetails.currentAddress !== undefined) {
                    updateData['currentAddress'] = req.body.companyDetails.currentAddress;
                }
                if (req.body.companyDetails.city !== undefined) {
                    updateData['city'] = req.body.companyDetails.city;
                }
                if (req.body.companyDetails.state !== undefined) {
                    updateData['state'] = req.body.companyDetails.state;
                }
                if (req.body.companyDetails.pincode !== undefined) {
                    updateData['pincode'] = req.body.companyDetails.pincode;
                }
                if (req.body.companyDetails.industryType !== undefined) {
                    updateData['industryType'] = req.body.companyDetails.industryType;
                }
                if (req.body.companyDetails.panCardNumber !== undefined) {
                    updateData['panCardNumber'] = req.body.companyDetails.panCardNumber;
                }
                if (req.body.companyDetails.panCardFile !== undefined) {
                    updateData['panCardFile'] = req.body.companyDetails.panCardFile;
                }
                if (req.body.companyDetails.gstin !== undefined) {
                    updateData['gstin'] = req.body.companyDetails.gstin;
                }
                if (req.body.companyDetails.bankName !== undefined) {
                    updateData['bankName'] = req.body.companyDetails.bankName;
                }
                if (req.body.companyDetails.bankAccountNumber !== undefined) {
                    updateData['bankAccountNumber'] = req.body.companyDetails.bankAccountNumber;
                }
                if (req.body.companyDetails.ifscCode !== undefined) {
                    updateData['ifscCode'] = req.body.companyDetails.ifscCode;
                }
                if (req.body.companyDetails.chequeOrStatementFile !== undefined) {
                    updateData['chequeOrStatementFile'] = req.body.companyDetails.chequeOrStatementFile;
                }
            }
            // Add updated timestamp
            updateData.updatedAt = new Date();
            updatedUser = yield Corporate_1.default.findByIdAndUpdate(userObjectId, { $set: updateData }, { new: true, runValidators: false });
        }
        if (!updatedUser) {
            res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'User not found'
            });
            return;
        }
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
            status: true,
            message: 'User profile updated successfully',
            data: {
                user: updatedUser
            }
        });
    }
    catch (error) {
        console.error('Error in updateUserProfile:', error);
        (0, ErrorHandler_1.dbError)(error, res);
    }
});
const AdminUserProfileManagementController = {
    getUserProfile,
    updateUserProfile
};
exports.default = AdminUserProfileManagementController;

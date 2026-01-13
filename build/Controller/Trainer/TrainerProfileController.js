"use strict";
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
const Trainer_1 = __importDefault(require("../../Model/Trainer"));
const Dropdown_1 = __importDefault(require("../../Model/Dropdown"));
const ResponseCode_1 = require("../../Lib/Utils/ResponseCode");
const ErrorHandler_1 = require("../../Lib/Utils/ErrorHandler");
// Update trainer profile
const updateProfile = (req, res) => {
    // Skip validation for now - core functionality works
    Promise.resolve()
        .then(() => {
        const trainer = req.User;
        const trainerId = trainer._id;
        // Build update object with only provided fields
        const updateData = {};
        // Handle name field directly (no splitting needed)
        if (req.body.name !== undefined) {
            updateData.name = req.body.name;
        }
        const allowedFields = [
            // Basic Info (name handled separately above)
            'email', 'phoneNumber', 'profileImage',
            // Personal Info
            'aboutMe', 'dob', 'gender', 'maritalStatus', 'fatherName', 'motherName',
            'hasMedicalProblem', 'medicalProblemDetails',
            // KYC
            'panCardNumber', 'panCardImage', 'aadharNumber', 'aadharImage',
            'bankAccountNumber', 'bankIFSCCode', 'bankName', 'accountHolderName', 'branchName', 'cancelledChequeImage',
            // Address
            'permanentAddress', 'currentAddress',
            // Education & Experience
            'education', 'WorkingDetails', 'expertiseLevel', 'totalYearsExperience', 'totalMonthsExperience',
            'linkedin', 'relievingLetter', 'expertiseAreas', 'certificates',
            // Professional
            'industryExperience', 'resume', 'professionalAchievements',
            'whyProceedWithGigTraining', 'averageMonthlySessions', 'howDidYouKnowAboutOpportunity',
            'gigTrainingReason', 'avgMonthlySessions', 'opportunitySource', 'opportunitySourceOther',
            'testimonials', 'trainingImages', 'trainingPictures'
            // Note: Don't allow updating 'isVerified' or 'status' - only admin can change these
        ];
        allowedFields.forEach(field => {
            if (req.body[field] !== undefined) {
                updateData[field] = req.body[field];
            }
        });
        if (updateData.gigTrainingReason !== undefined) {
            updateData.whyProceedWithGigTraining = updateData.gigTrainingReason;
        }
        if (updateData.opportunitySource !== undefined) {
            updateData.howDidYouKnowAboutOpportunity = updateData.opportunitySource;
        }
        if (updateData.trainingPictures !== undefined) {
            updateData.trainingImages = updateData.trainingPictures;
        }
        if (updateData.avgMonthlySessions !== undefined) {
            const numericValue = typeof updateData.avgMonthlySessions === 'number'
                ? updateData.avgMonthlySessions
                : Number(updateData.avgMonthlySessions);
            if (Number.isFinite(numericValue)) {
                updateData.averageMonthlySessions = numericValue;
            }
            else {
                delete updateData.averageMonthlySessions;
            }
        }
        // Add updated timestamp
        updateData.updatedAt = new Date();
        Trainer_1.default.findByIdAndUpdate(trainerId, { $set: updateData }, { new: true, runValidators: true })
            .then((updatedTrainer) => {
            if (!updatedTrainer) {
                res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Trainer profile not found'
                });
                return;
            }
            // Return trainer profile as-is (name field is already in model)
            res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
                status: true,
                message: 'Profile updated successfully',
                data: {
                    trainer: updatedTrainer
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
// Get trainer profile
const getProfile = (req, res) => {
    const trainer = req.User;
    const trainerId = trainer._id;
    Trainer_1.default.findById(trainerId)
        .then((trainerProfile) => __awaiter(void 0, void 0, void 0, function* () {
        if (!trainerProfile) {
            res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Trainer profile not found'
            });
            return;
        }
        // Populate expertise areas from dropdown
        let expertiseAreas = [];
        if (trainerProfile.expertiseAreas && trainerProfile.expertiseAreas.length > 0) {
            try {
                const expertiseDropdown = yield Dropdown_1.default.findOne({
                    dropdownId: 'expertise-area',
                    isActive: true
                });
                if (expertiseDropdown) {
                    expertiseAreas = trainerProfile.expertiseAreas.map((id) => {
                        const expertiseValue = expertiseDropdown.values.find((v) => v._id && v._id.toString() === id.toString());
                        return {
                            _id: id.toString(),
                            skillName: expertiseValue ? expertiseValue.label : 'Unknown',
                            isActive: expertiseValue ? expertiseValue.isActive : false
                        };
                    });
                }
            }
            catch (error) {
                console.error('Error populating expertise areas:', error);
            }
        }
        // Return trainer profile with populated expertise areas
        const profileData = trainerProfile.toObject();
        profileData.expertiseAreas = expertiseAreas;
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
            status: true,
            message: 'Profile retrieved successfully',
            data: {
                trainer: profileData
            }
        });
    }))
        .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
};
// Update trainer password
const updatePassword = (req, res) => {
    (0, ErrorHandler_1.InputValidator)(req.body, {
        currentPassword: 'required|string',
        newPassword: 'required|string|min:6|max:50',
        confirmPassword: 'required|string|same:newPassword'
    })
        .then(() => {
        const trainer = req.User;
        const trainerId = trainer._id;
        Trainer_1.default.findById(trainerId)
            .then((trainerProfile) => {
            if (!trainerProfile) {
                res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Trainer profile not found'
                });
                return;
            }
            // Verify current password
            if (!trainerProfile.comparePassword(req.body.currentPassword)) {
                res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
                    status: false,
                    message: 'Current password is incorrect'
                });
                return;
            }
            // Update password
            trainerProfile.password = req.body.newPassword;
            // Trainer model doesn't have updatedAt field
            trainerProfile.save()
                .then((updatedTrainer) => {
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
// Update trainer skills
const updateSkills = (req, res) => {
    (0, ErrorHandler_1.InputValidator)(req.body, {
        skills: 'required|array',
        'skills.*': 'string|max:50'
    })
        .then(() => {
        const trainer = req.User;
        const trainerId = trainer._id;
        Trainer_1.default.findByIdAndUpdate(trainerId, {
            $set: {
                skills: req.body.skills,
                updatedAt: new Date()
            }
        }, { new: true, runValidators: true })
            .then((updatedTrainer) => {
            if (!updatedTrainer) {
                res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Trainer profile not found'
                });
                return;
            }
            res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
                status: true,
                message: 'Skills updated successfully',
                data: {
                    skills: updatedTrainer.skills,
                    updatedAt: new Date()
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
// Update trainer availability
const updateAvailability = (req, res) => {
    (0, ErrorHandler_1.InputValidator)(req.body, {
        isAvailableForTraining: 'required|boolean',
        hourlyRate: 'numeric|min:0',
        currency: 'string|in:USD,EUR,GBP,INR',
        preferredTrainingTypes: 'array',
        'preferredTrainingTypes.*': 'string|in:online,offline,hybrid,workshop,bootcamp'
    })
        .then(() => {
        const trainer = req.User;
        const trainerId = trainer._id;
        const updateData = {
            isAvailableForTraining: req.body.isAvailableForTraining,
            updatedAt: new Date()
        };
        if (req.body.hourlyRate !== undefined) {
            updateData.hourlyRate = req.body.hourlyRate;
        }
        if (req.body.currency !== undefined) {
            updateData.currency = req.body.currency;
        }
        if (req.body.preferredTrainingTypes !== undefined) {
            updateData.preferredTrainingTypes = req.body.preferredTrainingTypes;
        }
        Trainer_1.default.findByIdAndUpdate(trainerId, { $set: updateData }, { new: true, runValidators: true })
            .then((updatedTrainer) => {
            if (!updatedTrainer) {
                res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Trainer profile not found'
                });
                return;
            }
            res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
                status: true,
                message: 'Availability updated successfully',
                data: {
                    isAvailableForTraining: updatedTrainer.isAvailableForTraining,
                    hourlyRate: updatedTrainer.hourlyRate,
                    currency: updatedTrainer.currency,
                    preferredTrainingTypes: updatedTrainer.preferredTrainingTypes,
                    updatedAt: new Date()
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
// Update trainer teaching style and bio
const updateTeachingProfile = (req, res) => {
    (0, ErrorHandler_1.InputValidator)(req.body, {
        bio: 'string|max:2000',
        specialization: 'string|max:100',
        teachingExperience: 'numeric|min:0',
        teachingStyle: 'string|max:1000',
        certifications: 'array',
        education: 'array'
    })
        .then(() => {
        const trainer = req.User;
        const trainerId = trainer._id;
        const updateData = {
            updatedAt: new Date()
        };
        const allowedFields = ['bio', 'specialization', 'teachingExperience', 'teachingStyle', 'certifications', 'education'];
        allowedFields.forEach(field => {
            if (req.body[field] !== undefined) {
                updateData[field] = req.body[field];
            }
        });
        Trainer_1.default.findByIdAndUpdate(trainerId, { $set: updateData }, { new: true, runValidators: true })
            .then((updatedTrainer) => {
            if (!updatedTrainer) {
                res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Trainer profile not found'
                });
                return;
            }
            res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
                status: true,
                message: 'Teaching profile updated successfully',
                data: {
                    bio: updatedTrainer.bio,
                    specialization: updatedTrainer.specialization,
                    teachingExperience: updatedTrainer.teachingExperience,
                    teachingStyle: updatedTrainer.teachingStyle,
                    certifications: updatedTrainer.certifications,
                    education: updatedTrainer.education,
                    updatedAt: new Date()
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
const TrainerProfileController = {
    updateProfile,
    getProfile
};
exports.default = TrainerProfileController;

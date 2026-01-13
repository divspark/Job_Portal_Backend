"use strict";
// src/Controller/Recruiter/Profile.ts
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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importStar(require("mongoose"));
const ErrorHandler_1 = require("../../Lib/Utils/ErrorHandler");
const ResponseCode_1 = require("../../Lib/Utils/ResponseCode");
const User_1 = __importDefault(require("../../Model/User"));
const Recruiter_1 = __importDefault(require("../../Model/Recruiter"));
const addProfessionalInfo = (req, res) => {
    const validationRules = {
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
        joinReason: 'string|maxLength:1000', // ✅ Increased from 30 to 1000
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
    (0, ErrorHandler_1.InputValidator)(req.body, validationRules)
        .then(() => {
        var _a;
        const recruiterUserId = (_a = req === null || req === void 0 ? void 0 : req.User) === null || _a === void 0 ? void 0 : _a._id;
        if (!recruiterUserId) {
            res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
                status: false,
                message: 'User not found'
            });
            return;
        }
        // Find recruiter profile
        Recruiter_1.default.findOne({ user: new mongoose_1.Types.ObjectId(recruiterUserId) })
            .then((recruiter) => {
            if (!recruiter) {
                res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Recruiter profile not found'
                });
                return;
            }
            // Update recruiter with professional info
            const sectorId = Array.isArray(req.body.sectorSpecialization)
                ? req.body.sectorSpecialization.reduce((acc, id) => {
                    if (mongoose_1.default.Types.ObjectId.isValid(id)) {
                        acc.push(new mongoose_1.default.Types.ObjectId(id));
                    }
                    return acc;
                }, [])
                : [];
            console.log('sectorId ====>', sectorId);
            const addData = {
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
            }
            else {
                addData.otherJobSourceSpecification = '';
            }
            if (req.body.hasMedicalProblem) {
                addData.medicalProblemDetails = req.body.medicalProblemDetails;
            }
            else {
                addData.medicalProblemDetails = '';
            }
            if (req.body.otherSectorSpecification) {
                addData.otherSectorSpecification = req.body.otherSectorSpecification;
            }
            Recruiter_1.default.findOneAndUpdate({ _id: recruiter._id }, { $set: addData }, { new: true })
                .then((data) => {
                res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
                    message: "Professional information added successfully",
                    status: true,
                    data
                });
            })
                .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
        })
            .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
    })
        .catch((error) => {
        res.status(ResponseCode_1.ResponseCode.VALIDATION_ERROR).json({
            status: false,
            message: error.message
        });
    });
};
const addKycInfo = (req, res) => {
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
    (0, ErrorHandler_1.InputValidator)(req.body, validationRules)
        .then(() => {
        var _a;
        const recruiterUserId = (_a = req === null || req === void 0 ? void 0 : req.User) === null || _a === void 0 ? void 0 : _a._id;
        if (!recruiterUserId) {
            res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
                status: false,
                message: 'User not found'
            });
            return;
        }
        // Find recruiter profile
        Recruiter_1.default.findOne({ user: recruiterUserId })
            .then((recruiter) => {
            if (!recruiter) {
                res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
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
            Recruiter_1.default.updateOne({ _id: recruiter._id }, { $set: addData })
                .then(() => {
                const response = {
                    status: true,
                    message: 'KYC information added successfully',
                    data: {
                        panDetails: req.body.panDetails,
                        aadharDetails: req.body.aadharDetails,
                        bankDetails: req.body.bankDetails,
                        cancelChequeOrPassbookImage: req.body.cancelChequeOrPassbookImage
                    }
                };
                res.status(ResponseCode_1.ResponseCode.SUCCESS).json(response);
            })
                .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
        })
            .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
    })
        .catch((error) => {
        res.status(ResponseCode_1.ResponseCode.VALIDATION_ERROR).json({
            status: false,
            message: error
        });
    });
};
const getOwnProfile = (req, res) => {
    var _a;
    const recruiterUserId = (_a = req === null || req === void 0 ? void 0 : req.User) === null || _a === void 0 ? void 0 : _a._id;
    User_1.default.aggregate([
        { $match: { _id: new mongoose_1.default.Types.ObjectId(recruiterUserId), role: 'recruiter' } },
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
            res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Recruiter profile not found'
            });
            return;
        }
        const recruiter = result[0];
        const response = {
            status: true,
            message: 'Profile fetched successfully',
            data: recruiter
        };
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json(response);
    })
        .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
};
const RecruiterProfileController = {
    addProfessionalInfo,
    addKycInfo,
    getOwnProfile
};
exports.default = RecruiterProfileController;

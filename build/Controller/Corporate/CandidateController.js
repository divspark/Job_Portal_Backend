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
exports.getTrainerDetails = exports.getJobSeekerDetails = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const ErrorHandler_1 = require("../../Lib/Utils/ErrorHandler");
const ResponseCode_1 = require("../../Lib/Utils/ResponseCode");
const JobSeeker_1 = __importDefault(require("../../Model/JobSeeker"));
const Trainer_1 = __importDefault(require("../../Model/Trainer"));
const JobApplication_1 = __importDefault(require("../../Model/JobApplication"));
const TrainingApplication_1 = __importDefault(require("../../Model/TrainingApplication"));
/**
 * Get Job Seeker details by ID
 * Corporate can only view job seekers who have applied to their jobs
 */
const getJobSeekerDetails = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const jobSeekerId = req.params.id;
        const corporateId = (_a = req.User) === null || _a === void 0 ? void 0 : _a._id;
        if (!corporateId) {
            res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
                status: false,
                message: 'Authentication required'
            });
            return;
        }
        // Validate ID format
        if (!mongoose_1.default.Types.ObjectId.isValid(jobSeekerId)) {
            res.status(ResponseCode_1.ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: 'Invalid job seeker ID'
            });
            return;
        }
        // Check if job seeker has applied to any of corporate's jobs
        const hasApplied = yield JobApplication_1.default.exists({
            applicantId: new mongoose_1.default.Types.ObjectId(jobSeekerId),
            jobId: {
                $in: yield JobApplication_1.default.distinct('jobId', {
                    applicantId: new mongoose_1.default.Types.ObjectId(jobSeekerId)
                })
            }
        });
        if (!hasApplied) {
            res.status(ResponseCode_1.ResponseCode.FORBIDDEN).json({
                status: false,
                message: 'You can only view job seekers who have applied to your jobs'
            });
            return;
        }
        // Fetch job seeker details
        const jobSeeker = yield JobSeeker_1.default.findById(jobSeekerId)
            .populate('sectorPreference')
            .lean();
        if (!jobSeeker) {
            res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Job seeker not found'
            });
            return;
        }
        // Get application statistics for this job seeker
        const totalApplications = yield JobApplication_1.default.countDocuments({
            applicantId: new mongoose_1.default.Types.ObjectId(jobSeekerId)
        });
        const response = {
            _id: jobSeeker._id.toString(),
            name: jobSeeker.name,
            profilePicture: jobSeeker.profilePicture,
            email: jobSeeker.email,
            phone: jobSeeker.phone,
            dob: jobSeeker.dob,
            gender: jobSeeker.gender,
            maritalStatus: jobSeeker.maritalStatus,
            // Address
            currentAddress: jobSeeker.currentAddress,
            permanentAddress: jobSeeker.permanentAddress,
            // Professional Info
            about: jobSeeker.about,
            summary: jobSeeker.summary,
            currentWorkingStatus: jobSeeker.currentWorkingStatus,
            noticePeriod: jobSeeker.noticePeriod,
            resume: jobSeeker.resume,
            // Education & Experience
            education: jobSeeker.education,
            experienceDetails: jobSeeker.experienceDetails,
            totalExperience: jobSeeker.totalExperience,
            totalExperienceInMonth: jobSeeker.totalExperienceInMonth,
            // Skills & Preferences
            skills: jobSeeker.skills,
            sectorPreference: jobSeeker.sectorPreference,
            roleLookingFor: jobSeeker.roleLookingFor,
            currentIndustry: jobSeeker.currentIndustry,
            areaOfExpertise: jobSeeker.areaOfExpertise,
            functionalArea: jobSeeker.functionalArea,
            preferredLocation: jobSeeker.preferredLocation,
            // Salary
            currentSalary: jobSeeker.currentSalary,
            expectedSalary: jobSeeker.expectedSalary,
            ctc: jobSeeker.ctc,
            expectedCtc: jobSeeker.expectedCtc,
            // Certifications & Languages
            certifications: jobSeeker.certifications,
            languages: jobSeeker.languages,
            // Additional Info
            handelTeams: jobSeeker.handelTeams,
            handelTeamExperience: jobSeeker.handelTeamExperience,
            willingToWork6Days: jobSeeker.willingToWork6Days,
            willingToRelocate: jobSeeker.willingToRelocate,
            relocationPreference: jobSeeker.relocationPreference,
            joinInStartup: jobSeeker.joinInStartup,
            isDifferentlyAbled: jobSeeker.isDifferentlyAbled,
            hasMedicalProblem: jobSeeker.hasMedicalProblem,
            medicalProblemDetails: jobSeeker.medicalProblemDetails,
            willingToTravel: jobSeeker.willingToTravel,
            // Status
            status: jobSeeker.status,
            isVerified: jobSeeker.isVerified,
            // Statistics
            totalApplications,
            createdAt: jobSeeker.createdAt,
            updatedAt: jobSeeker.updatedAt
        };
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
            status: true,
            message: 'Job seeker details retrieved successfully',
            data: response
        });
    }
    catch (error) {
        (0, ErrorHandler_1.dbError)(error, res);
    }
});
exports.getJobSeekerDetails = getJobSeekerDetails;
/**
 * Get Trainer details by ID
 * Corporate can only view trainers who have applied to their trainings
 */
const getTrainerDetails = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l;
    try {
        const trainerId = req.params.id;
        const corporateId = (_a = req.User) === null || _a === void 0 ? void 0 : _a._id;
        if (!corporateId) {
            res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
                status: false,
                message: 'Authentication required'
            });
            return;
        }
        // Validate ID format
        if (!mongoose_1.default.Types.ObjectId.isValid(trainerId)) {
            res.status(ResponseCode_1.ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: 'Invalid trainer ID'
            });
            return;
        }
        // Check if trainer has applied to any of corporate's trainings
        const hasApplied = yield TrainingApplication_1.default.exists({
            applicantId: new mongoose_1.default.Types.ObjectId(trainerId)
        });
        if (!hasApplied) {
            res.status(ResponseCode_1.ResponseCode.FORBIDDEN).json({
                status: false,
                message: 'You can only view trainers who have applied to your trainings'
            });
            return;
        }
        // Fetch trainer details
        const trainer = yield Trainer_1.default.findById(trainerId)
            .populate('user', 'firstName lastName email profileImage')
            .populate('sectorSpecialization')
            .lean();
        if (!trainer) {
            res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Trainer not found'
            });
            return;
        }
        // Get application statistics
        const totalApplications = yield TrainingApplication_1.default.countDocuments({
            applicantId: new mongoose_1.default.Types.ObjectId(trainerId)
        });
        const trainerAny = trainer;
        const user = trainerAny.user;
        const response = {
            _id: trainer._id.toString(),
            userId: (_b = user === null || user === void 0 ? void 0 : user._id) === null || _b === void 0 ? void 0 : _b.toString(),
            firstName: (user === null || user === void 0 ? void 0 : user.firstName) || '',
            lastName: (user === null || user === void 0 ? void 0 : user.lastName) || '',
            email: (user === null || user === void 0 ? void 0 : user.email) || '',
            profileImage: (user === null || user === void 0 ? void 0 : user.profileImage) || '',
            phone: trainerAny.phone,
            // Address
            currentAddress: trainer.currentAddress,
            permanentAddress: trainer.permanentAddress,
            // Professional Info
            aboutMe: trainer.aboutMe,
            resume: trainer.resume,
            totalYearsExperience: trainer.totalYearsExperience,
            industryExperience: trainer.industryExperience,
            expertiseAreas: trainer.expertiseAreas,
            sectorSpecialization: trainerAny.sectorSpecialization,
            // Education & Experience
            education: trainer.education,
            WorkingDetails: trainer.WorkingDetails,
            totalMonthsExperience: trainer.totalMonthsExperience,
            linkedin: trainer.linkedin,
            relievingLetter: trainer.relievingLetter,
            certificates: trainer.certificates,
            // Personal Info
            dob: trainer.dob,
            gender: trainer.gender,
            maritalStatus: trainer.maritalStatus,
            fatherName: trainer.fatherName,
            motherName: trainer.motherName,
            hasMedicalProblem: trainer.hasMedicalProblem,
            medicalProblemDetails: trainer.medicalProblemDetails,
            // KYC
            kycDetails: trainerAny.kycDetails ? {
                panDetails: {
                    number: (_c = trainerAny.kycDetails.panDetails) === null || _c === void 0 ? void 0 : _c.number,
                    image: (_d = trainerAny.kycDetails.panDetails) === null || _d === void 0 ? void 0 : _d.image
                },
                aadharDetails: {
                    number: (_e = trainerAny.kycDetails.aadharDetails) === null || _e === void 0 ? void 0 : _e.number,
                    image: (_f = trainerAny.kycDetails.aadharDetails) === null || _f === void 0 ? void 0 : _f.image
                },
                bankDetails: {
                    accountNumber: (_g = trainerAny.kycDetails.bankDetails) === null || _g === void 0 ? void 0 : _g.accountNumber,
                    accountHolderName: (_h = trainerAny.kycDetails.bankDetails) === null || _h === void 0 ? void 0 : _h.accountHolderName,
                    bankName: (_j = trainerAny.kycDetails.bankDetails) === null || _j === void 0 ? void 0 : _j.bankName,
                    ifscCode: (_k = trainerAny.kycDetails.bankDetails) === null || _k === void 0 ? void 0 : _k.ifscCode,
                    accountType: (_l = trainerAny.kycDetails.bankDetails) === null || _l === void 0 ? void 0 : _l.accountType
                },
                cancelChequeOrPassbookImage: trainerAny.kycDetails.cancelChequeOrPassbookImage
            } : null,
            // Training Info
            professionalAchievements: trainer.professionalAchievements,
            branchName: trainer.branchName,
            whyProceedWithGigTraining: trainer.whyProceedWithGigTraining,
            averageMonthlySessions: trainer.averageMonthlySessions,
            howDidYouKnowAboutOpportunity: trainer.howDidYouKnowAboutOpportunity,
            testimonials: trainer.testimonials,
            trainingImages: trainer.trainingImages,
            // Status
            status: trainer.status,
            isVerified: trainer.isVerified,
            // Statistics
            totalApplications,
            createdAt: trainerAny.createdAt,
            updatedAt: trainerAny.updatedAt
        };
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
            status: true,
            message: 'Trainer details retrieved successfully',
            data: response
        });
    }
    catch (error) {
        (0, ErrorHandler_1.dbError)(error, res);
    }
});
exports.getTrainerDetails = getTrainerDetails;

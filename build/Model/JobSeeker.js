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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importStar(require("mongoose"));
const password_hash_1 = __importDefault(require("password-hash"));
// Define the address schema for reuse
const AddressSchema = new mongoose_1.Schema({
    address: { type: String },
    city: { type: String },
    state: { type: String },
    pincode: { type: String }
});
// Define the experience entry schema
const ExperienceSchema = new mongoose_1.Schema({
    companyName: { type: String },
    // position: { type: String, required: true },
    employmentType: { type: String },
    startDate: { type: String },
    endDate: { type: String },
    currentlyWorking: { type: Boolean, default: false }
    // description: { type: String }
});
// Define the education schema
const EducationSchema = new mongoose_1.Schema({
    degree: { type: String },
    institution: { type: String },
    studyType: { type: String },
    startDate: { type: String },
    endDate: { type: String }
});
const CertificationSchema = new mongoose_1.Schema({
    name: { type: String },
    organization: { type: String },
    issueDate: { type: Date },
    expiryDate: { type: Date }
});
// Main JobSeeker schema
const JobSeekerSchema = new mongoose_1.Schema({
    name: { type: String },
    profilePicture: { type: String },
    dob: { type: Date },
    phone: {
        number: { type: String },
        countryCode: { type: String }
    },
    email: { type: String },
    password: { type: String },
    about: { type: String, maxlength: 500 },
    summary: { type: String, maxlength: 1000 }, // ✅ Added summary field for recruiter-created profiles
    currentAddress: { type: AddressSchema },
    permanentAddress: { type: AddressSchema },
    gender: { type: String, enum: ['male', 'female', 'other'] },
    currentWorkingStatus: {
        type: String,
        enum: ['working', 'not-working', 'serving-notice-period']
    },
    noticePeriod: { type: Number, default: 0 },
    resume: { type: String },
    education: [EducationSchema],
    experienceDetails: [ExperienceSchema],
    sectorPreference: [
        {
            type: mongoose_1.Schema.Types.ObjectId,
            ref: 'SectorSpecialization'
        }
    ],
    totalExperience: { type: Number, default: 0 },
    totalExperienceInMonth: { type: Number, default: 0 },
    currentSalary: { type: Number },
    expectedSalary: { type: Number },
    skills: [{ type: String }],
    roleLookingFor: { type: String },
    currentIndustry: { type: String },
    areaOfExpertise: { type: String },
    functionalArea: { type: String },
    preferredLocation: { type: String },
    ctc: { type: Number },
    expectedCtc: { type: Number },
    certifications: [CertificationSchema],
    maritalStatus: { type: String, enum: ['single', 'married', 'divorced', 'widowed'] },
    handelTeams: { type: Boolean, default: false },
    handelTeamExperience: { type: Number },
    willingToWork6Days: { type: Boolean, default: false },
    willingToRelocate: { type: Boolean, default: false },
    relocationPreference: {
        type: String
    },
    joinInStartup: { type: Boolean, default: false },
    isDifferentlyAbled: { type: Boolean, default: false },
    hasMedicalProblem: { type: Boolean, default: false },
    medicalProblemDetails: { type: String },
    willingToTravel: { type: Boolean, default: false },
    languages: [
        {
            language: { type: String }
        }
    ],
    // Progress tracking for multi-stage signup
    signupProgress: {
        type: Number,
        default: 25, // 25% after first stage completion
        min: 0,
        max: 100
    },
    completedStages: {
        type: [Number],
        default: [1] // Stage 1 completed after initial signup
    },
    currentStage: {
        type: Number,
        default: 2 // Next stage to complete
    },
    // System fields
    token: String,
    isVerified: {
        type: Boolean,
        default: false
    },
    addedBy: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User'
    },
    status: {
        type: String,
        enum: ['active', 'inactive', 'blocked', 'pending'],
        default: 'pending'
    }
}, { timestamps: true });
JobSeekerSchema.methods.comparePassword = function (candidatePassword) {
    return password_hash_1.default.verify(candidatePassword, this.password);
};
const JobSeekerModel = mongoose_1.default.model('JobSeeker', JobSeekerSchema);
exports.default = JobSeekerModel;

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
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importStar(require("mongoose"));
// Define the address schema for reuse
const AddressSchema = new mongoose_1.Schema({
    address: { type: String },
    city: { type: String },
    state: { type: String },
    pincode: { type: String }
});
// Define the experience entry schema
const ExperienceSchema = new mongoose_1.Schema({
    name: { type: String },
    position: { type: String },
    employmentType: { type: String },
    startYear: { type: Number }
});
// Define the bank details schema
const BankDetailsSchema = new mongoose_1.Schema({
    accountNumber: { type: String },
    accountHolderName: { type: String },
    bankName: { type: String },
    ifscCode: { type: String },
    accountType: { type: String }
});
const PanDetailsSchema = new mongoose_1.Schema({
    number: { type: String },
    image: { type: String }
});
const AadharDetailsSchema = new mongoose_1.Schema({
    number: { type: String },
    image: { type: String }
});
// Define the KYC details schema
const KycDetailsSchema = new mongoose_1.Schema({
    panDetails: { type: PanDetailsSchema },
    aadharDetails: { type: AadharDetailsSchema },
    bankDetails: { type: BankDetailsSchema },
    cancelChequeOrPassbookImage: { type: String }
});
// Define the reference schema
const ReferenceSchema = new mongoose_1.Schema({
    name: { type: String },
    contactNo: { type: String },
    organization: { type: String },
    designation: { type: String }
});
// Main Recruiter schema
const RecruiterSchema = new mongoose_1.Schema({
    // Reference to the User model (contains email and password)
    user: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    recruiterId: {
        type: String,
        unique: true
    },
    phone: {
        number: { type: String },
        countryCode: { type: String }
    },
    currentAddress: { type: AddressSchema },
    permanentAddress: { type: AddressSchema },
    resume: { type: String },
    sectorSpecialization: {
        type: [mongoose_1.Schema.Types.ObjectId],
    },
    totalExperience: { type: Number },
    experienceLevel: {
        type: [String]
    },
    lastOrganization: { type: ExperienceSchema },
    about: { type: String, maxlength: 500 },
    kycDetails: { type: KycDetailsSchema },
    isVerified: {
        type: Boolean,
        default: false
    },
    otherSectorSpecification: { type: String },
    otherJobSourceSpecification: { type: String },
    relievingLetter: { type: String },
    linkedinProfile: { type: String },
    latestQualification: { type: String },
    joinReason: { type: String, maxlength: 30 },
    monthlyClosures: { type: Number },
    jobSource: {
        type: String,
        enum: ['Social Media', 'Friends', 'Job portal', 'Colleagues', 'Other']
    },
    fatherName: { type: String },
    motherName: { type: String },
    references: [ReferenceSchema],
    hasMedicalProblem: { type: Boolean },
    medicalProblemDetails: { type: String },
    // Progress tracking for multi-stage signup
    signupProgress: {
        type: Number,
        default: 25, // 25% after first stage completion (1/4 stages)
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
    status: {
        type: String,
        enum: ['active', 'inactive', 'blocked', 'pending'],
        default: 'pending'
    }
}, { timestamps: true });
const RecruiterModel = mongoose_1.default.model('Recruiter', RecruiterSchema);
exports.default = RecruiterModel;

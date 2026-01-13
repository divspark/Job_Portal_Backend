import mongoose, { Document, Schema } from 'mongoose';
import { RecruiterModelType } from '../Lib/DataTypes/Models/Recruiter';

// Define the address schema for reuse
const AddressSchema = new Schema({
    address: { type: String },
    city: { type: String },
    state: { type: String },
    pincode: { type: String }
});

// Define the experience entry schema
const ExperienceSchema = new Schema({
    name: { type: String },
    position: { type: String },
    employmentType: { type: String },
    startYear: { type: Number }
});

// Define the bank details schema
const BankDetailsSchema = new Schema({
    accountNumber: { type: String },
    accountHolderName: { type: String },
    bankName: { type: String },
    ifscCode: { type: String },
    accountType: { type: String }
});

const PanDetailsSchema = new Schema({
    number: { type: String },
    image: { type: String }
});

const AadharDetailsSchema = new Schema({
    number: { type: String },
    image: { type: String }
});

// Define the KYC details schema
const KycDetailsSchema = new Schema({
    panDetails: { type: PanDetailsSchema },
    aadharDetails: { type: AadharDetailsSchema },
    bankDetails: { type: BankDetailsSchema },
    cancelChequeOrPassbookImage: { type: String }
});

// Define the reference schema
const ReferenceSchema = new Schema({
    name: { type: String },
    contactNo: { type: String },
    organization: { type: String },
    designation: { type: String }
});

// Main Recruiter schema
const RecruiterSchema = new Schema<RecruiterModelType<Document>>(
    {
        // Reference to the User model (contains email and password)
        user: {
            type: Schema.Types.ObjectId,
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
            type: [Schema.Types.ObjectId],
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
    },
    { timestamps: true }
);

const RecruiterModel = mongoose.model<RecruiterModelType<Document>>('Recruiter', RecruiterSchema);
export default RecruiterModel;

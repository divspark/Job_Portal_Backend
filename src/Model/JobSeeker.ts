import mongoose, { Document, Schema } from 'mongoose';
import { JobSeekerModelType } from '../Lib/DataTypes/Models/JobSeeker';
import passwordHash from 'password-hash';

// Define the address schema for reuse
const AddressSchema = new Schema({
    address: { type: String },
    city: { type: String },
    state: { type: String },
    pincode: { type: String }
});

// Define the experience entry schema
const ExperienceSchema = new Schema({
    companyName: { type: String },
    // position: { type: String, required: true },
    employmentType: { type: String },
    startDate: { type: String },
    endDate: { type: String },
    currentlyWorking: { type: Boolean, default: false }
    // description: { type: String }
});

// Define the education schema
const EducationSchema = new Schema({
    degree: { type: String },
    institution: { type: String },
    studyType: { type: String },
    startDate: { type: String },
    endDate: { type: String }
});

const CertificationSchema = new Schema({
    name: { type: String },
    organization: { type: String },
    issueDate: { type: Date },
    expiryDate: { type: Date }
});
// Main JobSeeker schema
const JobSeekerSchema = new Schema<JobSeekerModelType>(
    {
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
                type: Schema.Types.ObjectId,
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
            type: Schema.Types.ObjectId,
            ref: 'User'
        },
        status: {
            type: String,
            enum: ['active', 'inactive', 'blocked', 'pending'],
            default: 'pending'
        }
    },
    { timestamps: true }
);

JobSeekerSchema.methods.comparePassword = function (candidatePassword: string): boolean {
    return passwordHash.verify(candidatePassword, this.password);
};

const JobSeekerModel = mongoose.model<JobSeekerModelType>('JobSeeker', JobSeekerSchema);
export default JobSeekerModel;

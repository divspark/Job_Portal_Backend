import mongoose, { Document, Schema } from 'mongoose';
import { TrainerModelType } from '../Lib/DataTypes/Models/Trainer';
import passwordHash from 'password-hash';

const TrainerSchema = new Schema<TrainerModelType<Document>>(
    {
        // Stage 1: Basic Information (before dashboard)
        name: {
            type: String,
            required: true
        },
        email: {
            type: String,
            required: true,
            unique: true
        },
        password: {
            type: String,
            required: true
        },
        phoneNumber: {
            type: String,
            required: true
        },
        profileImage: {
            type: String,
            default: 'https://e7.pngegg.com/pngimages/867/694/png-clipart-user-profile-default-computer-icons-network-video-recorder-avatar-cartoon-maker-blue-text.png'
        },
        
        // Personal Information
        aboutMe: String,
        dob: Date,
        gender: {
            type: String,
            enum: ['male', 'female', 'other']
        },
        maritalStatus: {
            type: String,
            enum: ['single', 'married', 'divorced', 'widowed']
        },
        fatherName: String,
        motherName: String,
        hasMedicalProblem: {
            type: Boolean,
            default: false
        },
        medicalProblemDetails: String,

        // Stage 2: KYC Information (after dashboard)
        panCardNumber: String,
        panCardImage: String,
        aadharNumber: String,
        aadharImage: String,
        bankAccountNumber: String,
        bankIFSCCode: String,
        bankName: String,
        accountHolderName: String,
        cancelledChequeImage: String,

        // Stage 3: Address Information (after dashboard)
        permanentAddress: String,
        currentAddress: String,

        // Stage 2: Education Information (from frontend)
        education: [{
            degree: String,
            institution: String,
            studyType: String,
            startDate: String,
            endDate: String,
            document: String,
            fieldOfStudy: String
        }],
        
        // Stage 3: Working/Experience Information (from frontend)
        WorkingDetails: {
            companyName: String,
            designation: String,
            startDate: String,
            endDate: String
        },
        expertiseLevel: [String],
        totalYearsExperience: Number,
        totalMonthsExperience: Number,
        linkedin: String,
        relievingLetter: String,
        expertiseAreas: [Schema.Types.ObjectId], // References dropdown values, populated manually
        
        // Stage 4: Certificates (from frontend)
        certificates: [{
            title: String,
            organisation: String,
            issueDate: String,
            expiryDate: String
        }],
        
        // Stage 4: Professional Information (legacy/additional)
        resume: String,
        latestQualification: String,
        qualificationDocuments: [String],
        customExpertiseAreas: [String],
        industryExperience: [String],
        languagesFluent: [String],
        certifications: [String],
        
        // Additional Professional Fields
        professionalAchievements: String,
        branchName: String,
        
        // Training-specific fields
        whyProceedWithGigTraining: String,
        averageMonthlySessions: Number,
        howDidYouKnowAboutOpportunity: String,
        gigTrainingReason: String,
        avgMonthlySessions: String,
        opportunitySource: String,
        opportunitySourceOther: String,
        
        // Testimonials and Training Images
        testimonials: [{
            clientName: String,
            clientContactNo: String,
            clientDesignation: String,
            clientCompany: String,
            testimonialText: String,
            rating: Number,
            date: Date,
            name: String,
            contactNo: String,
            organization: String,
            designation: String
        }],
        trainingImages: [String],
        trainingPictures: [String],
        
        // Progress tracking
        signupProgress: {
            type: Number,
            default: 20, // 20% after first stage completion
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
        status: {
            type: String,
            enum: ['active', 'inactive', 'blocked', 'pending'],
            default: 'pending'
        }
    },
    { timestamps: true }
);

TrainerSchema.methods.comparePassword = function (candidatePassword: string): boolean {
    return passwordHash.verify(candidatePassword, this.password);
};

const TrainerModel = mongoose.model<TrainerModelType<Document>>('Trainer', TrainerSchema);
export default TrainerModel;

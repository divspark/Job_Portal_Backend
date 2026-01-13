import mongoose, { Document, Schema } from 'mongoose';
import { RefereeModelType } from '../Lib/DataTypes/Models/Referee';
import passwordHash from 'password-hash';

const RefereeSchema = new Schema<RefereeModelType<Document>>(
    {
        // Stage 1: Basic Information (before dashboard)
        firstName: {
            type: String,
            required: true
        },
        lastName: {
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

        // Stage 2: Professional Background (after dashboard)
        currentCompany: String,
        currentDesignation: String,
        totalExperience: Number,
        industryExperience: [String],
        functionalAreas: [String],
        expertiseAreas: [String],

        // Stage 3: Referee Details (after dashboard)
        refereeType: {
            type: String,
            enum: ['internal', 'external', 'consultant']
        },
        organizationAffiliation: String,
        referenceCapacity: String,
        specializations: [String],
        availabilityHours: String,
        preferredCommunicationMode: [String],

        // Progress tracking
        signupProgress: {
            type: Number,
            default: 33, // 33% after first stage completion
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
            enum: ['active', 'inactive', 'pending'],
            default: 'pending'
        }
    },
    { timestamps: true }
);

RefereeSchema.methods.comparePassword = function (candidatePassword: string): boolean {
    return passwordHash.verify(candidatePassword, this.password);
};

const RefereeModel = mongoose.model<RefereeModelType<Document>>('Referee', RefereeSchema);
export default RefereeModel;

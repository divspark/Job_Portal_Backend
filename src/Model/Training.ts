import mongoose, { Schema } from 'mongoose';
import { TrainingModelType } from '../Lib/DataTypes/Models/Training';

const TrainingSchema = new Schema<TrainingModelType>(
    {
        // Basic Details
        title: {
            type: String,
            trim: true
        },
        description: {
            type: String,
            trim: true
        },
        
        // Skills
        skills: [{
            type: Schema.Types.ObjectId,
            ref: 'Skill'
        }],
        trainingMode: {
            type: String
        },
        sessionFrequency: {
            type: String
        },
        totalDurationDays: {
            type: Number,
            min: 1
        },
        hoursPerDay: {
            type: Number,
            min: 1,
            max: 24
        },
        minimumExperience: {
            type: String
        },
        subjectMatterExpertise: {
            type: String
        },
        
        // Additional Details
        qualificationsRequired: {
            type: String,
            trim: true
        },
        certificationUpload: {
            type: String,
            trim: true
        },
        sessionsExpected: {
            type: Number,
            min: 1
        },
        travelRequired: {
            type: Boolean,
            default: false
        },
        languagesFluent: [{
            type: String,
            trim: true
        }],
        participantsPerBatch: {
            type: Number,
            min: 1
        },
        studyMaterialsProvided: {
            type: Boolean,
            default: false
        },
        demoSessionBeforeConfirming: {
            type: Boolean,
            default: false
        },
        recommendationsFromPastClients: {
            type: Boolean,
            default: false
        },
        
        // Location Details (for hybrid and in-person training)
        address: {
            type: String,
            trim: true
        },
        city: {
            type: String,
            trim: true
        },
        state: {
            type: String,
            trim: true
        },
        pincode: {
            type: String,
            trim: true
        },
        
        // System fields
        postedBy: {
            type: Schema.Types.ObjectId,
            ref: 'Corporate'
        },
        status: {
            type: String,
            enum: ['pending', 'active', 'inactive', 'closed', 'blocked'],
            default: 'pending'
        }
    },
    {
        timestamps: true,
        versionKey: false
    }
);

// Indexes for better query performance
TrainingSchema.index({ postedBy: 1 });
TrainingSchema.index({ status: 1 });
TrainingSchema.index({ trainingMode: 1 });
TrainingSchema.index({ skills: 1 });
TrainingSchema.index({ createdAt: -1 });

// Text index for search functionality
TrainingSchema.index({ 
    title: 'text', 
    description: 'text',
    qualificationsRequired: 'text'
});

const TrainingModel = mongoose.model<TrainingModelType>('Training', TrainingSchema);

export default TrainingModel;

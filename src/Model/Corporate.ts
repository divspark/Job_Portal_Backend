import mongoose, { Schema } from 'mongoose';
import { CorporateModelType } from '../Lib/DataTypes/Models/Corporate';

// Basic Information Schema
const BasicInformationSchema = new Schema({
    companyName: {
        type: String,
        required: true
    },
    companyLogo: {
        type: String
    },
    companyContactNumber: {
        number: {
            type: String,
            required: true
        },
        countryCode: {
            type: String,
            required: true
        }
    },
    companyEmail: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    websiteURL: {
        type: String
    },
    companyType: {
        type: String,
        required: true
    },
    companyDescription: {
        type: String,
        default: ''
    }
});

// SPOC (Single Point of Contact) Information Schema
const SPOCInformationSchema = new Schema({
    fullName: {
        type: String,
        required: true
    },
    contactNumber: {
        number: {
            type: String,
            required: true
        },
        countryCode: {
            type: String,
            required: true
        }
    },
    email: {
        type: String,
        required: true
    }
});

// Main Corporate Schema
const CorporateSchema = new Schema(
    {
        basicInformation: {
            type: BasicInformationSchema,
            required: true
        },
        spocInformation: {
            type: SPOCInformationSchema,
            required: true
        },
        status: {
            type: String,
            enum: ['active', 'inactive', 'blocked', 'pending'],
            default: 'pending'
        },
        addedBy: {
            type: Schema.Types.ObjectId
        },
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
        isVerified: {
            type: Boolean,
            default: false
        },
        // Multi-stage signup fields
        nextStage: {
            type: Number,
            default: 2 // Next stage to complete
        },
        companyDetails: {
            type: Object,
            default: null
        },
        
        // Stage 2 fields (from frontend final-setup form)
        currentAddress: {
            type: String
        },
        city: {
            type: String
        },
        state: {
            type: String
        },
        pincode: {
            type: String
        },
        industryType: {
            type: String,
            enum: ['manufacturing', 'services', 'trading', 'other']
        },
        panCardNumber: {
            type: String
        },
        panCardFile: {
            type: String
        },
        gstin: {
            type: String
        },
        
        // Bank details
        bankName: {
            type: String
        },
        bankAccountNumber: {
            type: String
        },
        ifscCode: {
            type: String
        },
        chequeOrStatementFile: {
            type: String
        }
    },
    { timestamps: true }
);

// Create and export the model
const CorporateModel = mongoose.model<CorporateModelType>('Corporate', CorporateSchema);
export default CorporateModel;

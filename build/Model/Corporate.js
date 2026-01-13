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
// Basic Information Schema
const BasicInformationSchema = new mongoose_1.Schema({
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
const SPOCInformationSchema = new mongoose_1.Schema({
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
const CorporateSchema = new mongoose_1.Schema({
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
        type: mongoose_1.Schema.Types.ObjectId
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
}, { timestamps: true });
// Create and export the model
const CorporateModel = mongoose_1.default.model('Corporate', CorporateSchema);
exports.default = CorporateModel;

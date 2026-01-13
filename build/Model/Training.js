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
const TrainingSchema = new mongoose_1.Schema({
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
            type: mongoose_1.Schema.Types.ObjectId,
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
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Corporate'
    },
    status: {
        type: String,
        enum: ['pending', 'active', 'inactive', 'closed', 'blocked'],
        default: 'pending'
    }
}, {
    timestamps: true,
    versionKey: false
});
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
const TrainingModel = mongoose_1.default.model('Training', TrainingSchema);
exports.default = TrainingModel;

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
const RefereeSchema = new mongoose_1.Schema({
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
}, { timestamps: true });
RefereeSchema.methods.comparePassword = function (candidatePassword) {
    return password_hash_1.default.verify(candidatePassword, this.password);
};
const RefereeModel = mongoose_1.default.model('Referee', RefereeSchema);
exports.default = RefereeModel;

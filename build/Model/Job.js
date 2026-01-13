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
const JobSchema = new mongoose_1.Schema({
    jobTitle: {
        type: String
    },
    jobType: {
        type: String
    },
    workingHours: {
        type: String
    },
    workingDays: {
        type: String
    },
    isSundayWorking: {
        type: Boolean
    },
    officeLocation: {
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
    modeOfWork: {
        type: String
    },
    experienceLevel: {
        type: String
    },
    genderPreference: {
        type: String,
        enum: ['Male', 'Female', 'Others']
    },
    minimumEducation: {
        type: String
    },
    englishLevel: {
        type: String
    },
    regionalLanguageRequired: {
        type: Boolean,
        default: false
    },
    preferredAgeRange: {
        type: String
    },
    requiredSkills: [
        {
            type: mongoose_1.Schema.Types.ObjectId,
            ref: 'Skill'
        }
    ],
    twoWheelerMandatory: {
        type: Boolean,
        default: false
    },
    jobDescription: {
        type: String,
        minlength: 50,
        maxlength: 2000
    },
    isWalkInInterview: {
        type: Boolean,
        default: false
    },
    walkInDate: {
        type: Date
    },
    walkInTime: {
        type: String
    },
    walkInAddress: {
        type: String
    },
    spocName: {
        type: String
    },
    spocNumber: {
        type: String
    },
    // Salary Information
    salaryRange: {
        min: { type: Number },
        max: { type: Number },
        currency: { type: String, default: 'INR' }
    },
    salaryType: {
        type: String,
        enum: ['fixed', 'range', 'negotiable'],
        default: 'negotiable'
    },
    numberOfOpenings: {
        type: Number,
        default: 1,
        min: 1
    },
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
    timestamps: true
});
const JobModel = mongoose_1.default.model('Job', JobSchema);
exports.default = JobModel;

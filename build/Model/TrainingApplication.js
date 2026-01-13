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
exports.TrainingApplicationStatus = void 0;
const mongoose_1 = __importStar(require("mongoose"));
// Training Application status enum
var TrainingApplicationStatus;
(function (TrainingApplicationStatus) {
    TrainingApplicationStatus["PENDING"] = "pending";
    TrainingApplicationStatus["APPROVED"] = "approved";
    TrainingApplicationStatus["REJECTED"] = "rejected";
    TrainingApplicationStatus["HOLD"] = "hold";
    TrainingApplicationStatus["SHORTLISTED"] = "shortlisted";
    TrainingApplicationStatus["ENROLLED"] = "enrolled";
    TrainingApplicationStatus["COMPLETED"] = "completed";
    TrainingApplicationStatus["DROPPED"] = "dropped";
})(TrainingApplicationStatus || (exports.TrainingApplicationStatus = TrainingApplicationStatus = {}));
// Training Application schema
const TrainingApplicationSchema = new mongoose_1.Schema({
    trainingId: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: 'Training',
        required: true,
        index: true
    },
    applicantId: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: 'Trainer',
        required: true,
        index: true
    },
    applicantType: {
        type: String,
        default: 'trainer',
        index: true
    },
    // Application details
    motivationLetter: {
        type: String,
        maxlength: 2000
    },
    resume: {
        type: String // URL to resume file
    },
    portfolio: {
        type: String // URL to portfolio
    },
    teachingExperience: {
        type: Number,
        min: 0
    },
    relevantExperience: {
        type: Number,
        min: 0
    },
    availabilityDate: {
        type: Date
    },
    // Application metadata
    applicationDate: {
        type: Date,
        default: Date.now,
        index: true
    },
    // Status tracking
    status: {
        type: String,
        enum: Object.values(TrainingApplicationStatus),
        default: TrainingApplicationStatus.PENDING,
        index: true
    },
    statusHistory: [{
            status: {
                type: String,
                enum: Object.values(TrainingApplicationStatus),
                required: true
            },
            changedAt: {
                type: Date,
                default: Date.now
            },
            changedBy: {
                type: mongoose_1.default.Schema.Types.ObjectId,
                required: true,
                ref: 'Admin'
            },
            notes: {
                type: String,
                maxlength: 1000
            },
            stage: {
                type: String,
                enum: ['admin_review', 'corporate_review', 'final_decision'],
                required: true
            }
        }],
    // Admin review
    adminReview: {
        reviewedBy: {
            type: mongoose_1.default.Schema.Types.ObjectId,
            ref: 'Admin'
        },
        reviewedAt: Date,
        status: {
            type: String,
            enum: Object.values(TrainingApplicationStatus)
        },
        notes: {
            type: String,
            maxlength: 1000
        },
        feedback: {
            type: String,
            maxlength: 2000
        }
    },
    // Corporate review
    corporateReview: {
        reviewedBy: {
            type: mongoose_1.default.Schema.Types.ObjectId,
            ref: 'Corporate'
        },
        reviewedAt: Date,
        status: {
            type: String,
            enum: Object.values(TrainingApplicationStatus)
        },
        notes: {
            type: String,
            maxlength: 1000
        },
        feedback: {
            type: String,
            maxlength: 2000
        },
        interviewDate: Date,
        interviewLocation: String,
        interviewType: {
            type: String,
            enum: ['online', 'offline', 'phone']
        }
    },
    // Training-specific fields
    trainingDetails: {
        startDate: Date,
        endDate: Date,
        progress: {
            type: Number,
            min: 0,
            max: 100,
            default: 0
        },
        completionDate: Date,
        certificateIssued: {
            type: Boolean,
            default: false
        },
        certificateUrl: String
    },
    // Additional fields
    isActive: {
        type: Boolean,
        default: true,
        index: true
    },
    isArchived: {
        type: Boolean,
        default: false,
        index: true
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});
// Indexes for better performance
TrainingApplicationSchema.index({ trainingId: 1, applicantId: 1 }, { unique: true }); // Prevent duplicate applications
TrainingApplicationSchema.index({ trainingId: 1, status: 1 });
TrainingApplicationSchema.index({ applicantId: 1, status: 1 });
TrainingApplicationSchema.index({ status: 1, applicationDate: -1 });
// Virtual for applicant details
TrainingApplicationSchema.virtual('applicant', {
    ref: 'Trainer',
    localField: 'applicantId',
    foreignField: '_id',
    justOne: true
});
// Virtual for training details
TrainingApplicationSchema.virtual('training', {
    ref: 'Training',
    localField: 'trainingId',
    foreignField: '_id',
    justOne: true
});
// Method to update status
TrainingApplicationSchema.methods.updateStatus = function (newStatus, changedBy, stage, notes) {
    // Add to status history
    this.statusHistory.push({
        status: newStatus,
        changedAt: new Date(),
        changedBy,
        notes,
        stage
    });
    // Update current status
    this.status = newStatus;
    // Update appropriate review section
    if (stage === 'admin_review') {
        this.adminReview = {
            reviewedBy: changedBy,
            reviewedAt: new Date(),
            status: newStatus,
            notes,
            feedback: notes
        };
    }
    else if (stage === 'corporate_review') {
        this.corporateReview = {
            reviewedBy: changedBy,
            reviewedAt: new Date(),
            status: newStatus,
            notes,
            feedback: notes
        };
    }
};
// Static method to get applications by training
TrainingApplicationSchema.statics.getApplicationsByTraining = function (trainingId) {
    return this.find({ trainingId, isActive: true })
        .populate('applicantId', 'firstName lastName email phoneNumber skills experience')
        .sort({ applicationDate: -1 });
};
// Static method to get applications by applicant
TrainingApplicationSchema.statics.getApplicationsByApplicant = function (applicantId) {
    return this.find({ applicantId, isActive: true })
        .populate('trainingId', 'title description duration price category level')
        .sort({ applicationDate: -1 });
};
// Static method to get application statistics
TrainingApplicationSchema.statics.getApplicationStats = function () {
    return this.aggregate([
        {
            $group: {
                _id: '$status',
                count: { $sum: 1 }
            }
        }
    ]);
};
exports.default = mongoose_1.default.model('TrainingApplication', TrainingApplicationSchema);

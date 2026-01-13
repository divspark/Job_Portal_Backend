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
exports.ApplicationSource = exports.JobApplicationStatus = void 0;
const mongoose_1 = __importStar(require("mongoose"));
// Application status enum
var JobApplicationStatus;
(function (JobApplicationStatus) {
    JobApplicationStatus["PENDING"] = "pending";
    JobApplicationStatus["APPROVED"] = "approved";
    JobApplicationStatus["REJECTED"] = "rejected";
    JobApplicationStatus["HOLD"] = "hold";
    JobApplicationStatus["SHORTLISTED"] = "shortlisted";
    JobApplicationStatus["INTERVIEW_SCHEDULED"] = "interview_scheduled";
    JobApplicationStatus["INTERVIEW_COMPLETED"] = "interview_completed";
    JobApplicationStatus["OFFERED"] = "offered";
    JobApplicationStatus["ACCEPTED"] = "accepted";
    JobApplicationStatus["DECLINED"] = "declined";
})(JobApplicationStatus || (exports.JobApplicationStatus = JobApplicationStatus = {}));
// Application source enum
var ApplicationSource;
(function (ApplicationSource) {
    ApplicationSource["DIRECT"] = "direct";
    ApplicationSource["RECRUITER"] = "recruiter"; // Recruiter applied on behalf of JobSeeker
})(ApplicationSource || (exports.ApplicationSource = ApplicationSource = {}));
// Job Application schema
const JobApplicationSchema = new mongoose_1.Schema({
    jobId: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: 'Job',
        required: true,
        index: true
    },
    applicantId: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: 'JobSeeker',
        required: true,
        index: true
    },
    applicantType: {
        type: String,
        default: 'jobseeker',
        index: true
    },
    // Application details
    coverLetter: {
        type: String,
        maxlength: 2000
    },
    resume: {
        type: String // URL to resume file
    },
    portfolio: {
        type: String // URL to portfolio
    },
    expectedSalary: {
        type: Number,
        min: 0
    },
    salaryCurrency: {
        type: String,
        default: 'USD'
    },
    availabilityDate: {
        type: Date
    },
    noticePeriod: {
        type: Number,
        min: 0,
        default: 30 // 30 days default
    },
    // Application source and metadata
    source: {
        type: String,
        enum: Object.values(ApplicationSource),
        default: ApplicationSource.DIRECT,
        index: true
    },
    appliedBy: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: 'User'
    },
    applicationDate: {
        type: Date,
        default: Date.now,
        index: true
    },
    // Status tracking
    status: {
        type: String,
        enum: Object.values(JobApplicationStatus),
        default: JobApplicationStatus.PENDING,
        index: true
    },
    statusHistory: [{
            status: {
                type: String,
                enum: Object.values(JobApplicationStatus),
                required: true
            },
            changedAt: {
                type: Date,
                default: Date.now
            },
            changedBy: {
                type: mongoose_1.default.Schema.Types.ObjectId,
                required: true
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
            enum: Object.values(JobApplicationStatus)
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
            enum: Object.values(JobApplicationStatus)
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
JobApplicationSchema.index({ jobId: 1, applicantId: 1 }, { unique: true }); // Prevent duplicate applications
JobApplicationSchema.index({ jobId: 1, status: 1 });
JobApplicationSchema.index({ applicantId: 1, status: 1 });
JobApplicationSchema.index({ appliedBy: 1, applicationDate: -1 });
JobApplicationSchema.index({ status: 1, applicationDate: -1 });
// Virtual for applicant details
JobApplicationSchema.virtual('applicant', {
    ref: 'JobSeeker',
    localField: 'applicantId',
    foreignField: '_id',
    justOne: true
});
// Virtual for job details
JobApplicationSchema.virtual('job', {
    ref: 'Job',
    localField: 'jobId',
    foreignField: '_id',
    justOne: true
});
// Virtual for recruiter details (if applied by recruiter)
JobApplicationSchema.virtual('recruiter', {
    ref: 'Recruiter',
    localField: 'appliedBy',
    foreignField: '_id',
    justOne: true
});
// Method to update status
JobApplicationSchema.methods.updateStatus = function (newStatus, changedBy, stage, notes) {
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
// Static method to get applications by job
JobApplicationSchema.statics.getApplicationsByJob = function (jobId) {
    return this.find({ jobId, isActive: true })
        .populate('applicantId', 'firstName lastName email phoneNumber skills experience')
        .populate('appliedBy', 'firstName lastName email')
        .sort({ applicationDate: -1 });
};
// Static method to get applications by applicant
JobApplicationSchema.statics.getApplicationsByApplicant = function (applicantId) {
    return this.find({ applicantId, isActive: true })
        .populate('jobId', 'title companyName location employmentType salaryRange')
        .populate('appliedBy', 'firstName lastName email')
        .sort({ applicationDate: -1 });
};
// Static method to get application statistics
JobApplicationSchema.statics.getApplicationStats = function () {
    return this.aggregate([
        {
            $group: {
                _id: '$status',
                count: { $sum: 1 }
            }
        }
    ]);
};
exports.default = mongoose_1.default.model('JobApplication', JobApplicationSchema);

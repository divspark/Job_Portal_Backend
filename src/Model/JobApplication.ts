import mongoose, { Schema, Document } from 'mongoose';

// Application status enum
export enum JobApplicationStatus {
    PENDING = 'pending',
    APPROVED = 'approved',
    REJECTED = 'rejected',
    HOLD = 'hold',
    SHORTLISTED = 'shortlisted',
    INTERVIEW_SCHEDULED = 'interview_scheduled',
    INTERVIEW_COMPLETED = 'interview_completed',
    OFFERED = 'offered',
    ACCEPTED = 'accepted',
    DECLINED = 'declined'
}

// Application source enum
export enum ApplicationSource {
    DIRECT = 'direct',           // JobSeeker applied directly
    RECRUITER = 'recruiter'      // Recruiter applied on behalf of JobSeeker
}

// Job Application interface
export interface IJobApplication extends Document {
    _id: mongoose.Types.ObjectId;
    jobId: mongoose.Types.ObjectId;
    applicantId: mongoose.Types.ObjectId; // JobSeeker ID
    applicantType: 'jobseeker';
    
    // Application details
    coverLetter?: string;
    resume?: string;
    portfolio?: string;
    expectedSalary?: number;
    salaryCurrency?: string;
    availabilityDate?: Date;
    noticePeriod?: number; // in days
    
    // Application source and metadata
    source: ApplicationSource;
    appliedBy?: mongoose.Types.ObjectId; // Recruiter ID if applied by recruiter
    applicationDate: Date;
    
    // Status tracking
    status: JobApplicationStatus;
    statusHistory: Array<{
        status: JobApplicationStatus;
        changedAt: Date;
        changedBy: mongoose.Types.ObjectId;
        notes?: string;
        stage: 'admin_review' | 'corporate_review' | 'final_decision';
    }>;
    
    // Admin review
    adminReview?: {
        reviewedBy: mongoose.Types.ObjectId;
        reviewedAt: Date;
        status: JobApplicationStatus;
        notes?: string;
        feedback?: string;
    };
    
    // Corporate review
    corporateReview?: {
        reviewedBy: mongoose.Types.ObjectId;
        reviewedAt: Date;
        status: JobApplicationStatus;
        notes?: string;
        feedback?: string;
        interviewDate?: Date;
        interviewLocation?: string;
        interviewType?: 'online' | 'offline' | 'phone';
    };
    
    // Additional fields
    isActive: boolean;
    isArchived: boolean;
    createdAt: Date;
    updatedAt: Date;
}

// Job Application schema
const JobApplicationSchema: Schema = new Schema({
    jobId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Job',
        required: true,
        index: true
    },
    applicantId: {
        type: mongoose.Schema.Types.ObjectId,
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
        type: mongoose.Schema.Types.ObjectId,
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
            type: mongoose.Schema.Types.ObjectId,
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
            type: mongoose.Schema.Types.ObjectId,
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
            type: mongoose.Schema.Types.ObjectId,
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
JobApplicationSchema.methods.updateStatus = function(
    newStatus: JobApplicationStatus,
    changedBy: mongoose.Types.ObjectId,
    stage: 'admin_review' | 'corporate_review' | 'final_decision',
    notes?: string
): void {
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
    } else if (stage === 'corporate_review') {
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
JobApplicationSchema.statics.getApplicationsByJob = function(jobId: mongoose.Types.ObjectId) {
    return this.find({ jobId, isActive: true })
        .populate('applicantId', 'firstName lastName email phoneNumber skills experience')
        .populate('appliedBy', 'firstName lastName email')
        .sort({ applicationDate: -1 });
};

// Static method to get applications by applicant
JobApplicationSchema.statics.getApplicationsByApplicant = function(applicantId: mongoose.Types.ObjectId) {
    return this.find({ applicantId, isActive: true })
        .populate('jobId', 'title companyName location employmentType salaryRange')
        .populate('appliedBy', 'firstName lastName email')
        .sort({ applicationDate: -1 });
};

// Static method to get application statistics
JobApplicationSchema.statics.getApplicationStats = function() {
    return this.aggregate([
        {
            $group: {
                _id: '$status',
                count: { $sum: 1 }
            }
        }
    ]);
};

export default mongoose.model<IJobApplication>('JobApplication', JobApplicationSchema);

import mongoose, { Schema, Document } from 'mongoose';

// Training Application status enum
export enum TrainingApplicationStatus {
    PENDING = 'pending',
    APPROVED = 'approved',
    REJECTED = 'rejected',
    HOLD = 'hold',
    SHORTLISTED = 'shortlisted',
    ENROLLED = 'enrolled',
    COMPLETED = 'completed',
    DROPPED = 'dropped'
}

// Training Application interface
export interface ITrainingApplication extends Document {
    _id: mongoose.Types.ObjectId;
    trainingId: mongoose.Types.ObjectId;
    applicantId: mongoose.Types.ObjectId; // Trainer ID
    applicantType: 'trainer';
    
    // Application details
    motivationLetter?: string;
    resume?: string;
    portfolio?: string;
    teachingExperience?: number; // in years
    relevantExperience?: number; // in years
    availabilityDate?: Date;
    
    // Application metadata
    applicationDate: Date;
    
    // Status tracking
    status: TrainingApplicationStatus;
    statusHistory: Array<{
        status: TrainingApplicationStatus;
        changedAt: Date;
        changedBy: mongoose.Types.ObjectId;
        notes?: string;
        stage: 'admin_review' | 'corporate_review' | 'final_decision';
    }>;
    
    // Admin review
    adminReview?: {
        reviewedBy: mongoose.Types.ObjectId;
        reviewedAt: Date;
        status: TrainingApplicationStatus;
        notes?: string;
        feedback?: string;
    };
    
    // Corporate review
    corporateReview?: {
        reviewedBy: mongoose.Types.ObjectId;
        reviewedAt: Date;
        status: TrainingApplicationStatus;
        notes?: string;
        feedback?: string;
        interviewDate?: Date;
        interviewLocation?: string;
        interviewType?: 'online' | 'offline' | 'phone';
    };
    
    // Training-specific fields
    trainingDetails?: {
        startDate?: Date;
        endDate?: Date;
        progress?: number; // 0-100
        completionDate?: Date;
        certificateIssued?: boolean;
        certificateUrl?: string;
    };
    
    // Additional fields
    isActive: boolean;
    isArchived: boolean;
    createdAt: Date;
    updatedAt: Date;
}

// Training Application schema
const TrainingApplicationSchema: Schema = new Schema({
    trainingId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Training',
        required: true,
        index: true
    },
    applicantId: {
        type: mongoose.Schema.Types.ObjectId,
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
            type: mongoose.Schema.Types.ObjectId,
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
            type: mongoose.Schema.Types.ObjectId,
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
            type: mongoose.Schema.Types.ObjectId,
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
TrainingApplicationSchema.methods.updateStatus = function(
    newStatus: TrainingApplicationStatus,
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

// Static method to get applications by training
TrainingApplicationSchema.statics.getApplicationsByTraining = function(trainingId: mongoose.Types.ObjectId) {
    return this.find({ trainingId, isActive: true })
        .populate('applicantId', 'firstName lastName email phoneNumber skills experience')
        .sort({ applicationDate: -1 });
};

// Static method to get applications by applicant
TrainingApplicationSchema.statics.getApplicationsByApplicant = function(applicantId: mongoose.Types.ObjectId) {
    return this.find({ applicantId, isActive: true })
        .populate('trainingId', 'title description duration price category level')
        .sort({ applicationDate: -1 });
};

// Static method to get application statistics
TrainingApplicationSchema.statics.getApplicationStats = function() {
    return this.aggregate([
        {
            $group: {
                _id: '$status',
                count: { $sum: 1 }
            }
        }
    ]);
};

export default mongoose.model<ITrainingApplication>('TrainingApplication', TrainingApplicationSchema);

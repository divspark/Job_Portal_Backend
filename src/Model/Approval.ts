import mongoose, { Schema, Document } from 'mongoose';

// Approval status enum
export enum ApprovalStatus {
    PENDING = 'pending',
    APPROVED = 'approved',
    REJECTED = 'rejected',
    HOLD = 'hold',
    BLOCKED = 'blocked'
}

// Approval type enum
export enum ApprovalType {
    CORPORATE = 'corporate',
    RECRUITER = 'recruiter',
    TRAINER = 'trainer',
    JOBSEEKER = 'jobseeker',
    JOB = 'job',
    TRAINING = 'training'
}

// Base approval interface
export interface IApproval extends Document {
    _id: mongoose.Types.ObjectId;
    type: ApprovalType;
    status: ApprovalStatus;
    applicantId: mongoose.Types.ObjectId; // ID of the applicant (corporate, recruiter, trainer, etc.)
    applicantType: string; // Type of applicant for reference
    data: any; // The actual data that needs approval
    originalData?: any; // Original data before any edits
    submittedAt: Date;
    reviewedAt?: Date;
    reviewedBy?: mongoose.Types.ObjectId; // Admin/Super Admin who reviewed
    reviewerNotes?: string;
    rejectionReason?: string;
    version: number; // Track data versions for edit history
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
    
    // Methods
    updateStatus(status: ApprovalStatus, reviewedBy: mongoose.Types.ObjectId, notes?: string, rejectionReason?: string): void;
    updateData(newData: any): void;
}

// Approval schema
const ApprovalSchema: Schema = new Schema({
    type: {
        type: String,
        enum: Object.values(ApprovalType),
        required: true,
        index: true
    },
    status: {
        type: String,
        enum: Object.values(ApprovalStatus),
        default: ApprovalStatus.PENDING,
        index: true
    },
    applicantId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        index: true
    },
    applicantType: {
        type: String,
        required: true,
        index: true
    },
    data: {
        type: Schema.Types.Mixed,
        required: true
    },
    originalData: {
        type: Schema.Types.Mixed
    },
    submittedAt: {
        type: Date,
        default: Date.now,
        index: true
    },
    reviewedAt: {
        type: Date
    },
    reviewedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Admin'
    },
    reviewerNotes: {
        type: String,
        maxlength: 1000
    },
    rejectionReason: {
        type: String,
        maxlength: 1000
    },
    version: {
        type: Number,
        default: 1
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Indexes for better performance
ApprovalSchema.index({ type: 1, status: 1 });
ApprovalSchema.index({ applicantId: 1, applicantType: 1 });
ApprovalSchema.index({ submittedAt: -1 });
ApprovalSchema.index({ reviewedAt: -1 });

// Virtual for applicant reference
ApprovalSchema.virtual('applicant', {
    ref: function(this: IApproval) {
        switch (this.applicantType) {
            case 'corporate': return 'Corporate';
            case 'recruiter': return 'Recruiter';
            case 'trainer': return 'Trainer';
            case 'jobseeker': return 'JobSeeker';
            case 'job': return 'Job';
            case 'training': return 'Training';
            default: return null;
        }
    },
    localField: 'applicantId',
    foreignField: '_id',
    justOne: true
});

// Method to update approval status
ApprovalSchema.methods.updateStatus = function(
    status: ApprovalStatus,
    reviewedBy: mongoose.Types.ObjectId,
    notes?: string,
    rejectionReason?: string
): void {
    this.status = status;
    this.reviewedAt = new Date();
    this.reviewedBy = reviewedBy;
    this.version += 1;
    
    if (notes) this.reviewerNotes = notes;
    if (rejectionReason) this.rejectionReason = rejectionReason;
};

// Method to update approval data
ApprovalSchema.methods.updateData = function(newData: any): void {
    if (!this.originalData) {
        this.originalData = this.data;
    }
    this.data = newData;
    this.version += 1;
    this.status = ApprovalStatus.PENDING; // Reset to pending when data is updated
    this.reviewedAt = undefined;
    this.reviewedBy = undefined;
    this.reviewerNotes = undefined;
    this.rejectionReason = undefined;
};

// Static method to get pending approvals by type
ApprovalSchema.statics.getPendingByType = function(type: ApprovalType) {
    return this.find({ 
        type, 
        status: ApprovalStatus.PENDING, 
        isActive: true 
    }).sort({ submittedAt: -1 });
};

// Static method to get approval statistics
ApprovalSchema.statics.getApprovalStats = function() {
    return this.aggregate([
        {
            $group: {
                _id: { type: '$type', status: '$status' },
                count: { $sum: 1 }
            }
        },
        {
            $group: {
                _id: '$_id.type',
                statuses: {
                    $push: {
                        status: '$_id.status',
                        count: '$count'
                    }
                }
            }
        }
    ]);
};

export default mongoose.model<IApproval>('Approval', ApprovalSchema);

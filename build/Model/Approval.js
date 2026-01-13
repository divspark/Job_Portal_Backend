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
exports.ApprovalType = exports.ApprovalStatus = void 0;
const mongoose_1 = __importStar(require("mongoose"));
// Approval status enum
var ApprovalStatus;
(function (ApprovalStatus) {
    ApprovalStatus["PENDING"] = "pending";
    ApprovalStatus["APPROVED"] = "approved";
    ApprovalStatus["REJECTED"] = "rejected";
    ApprovalStatus["HOLD"] = "hold";
    ApprovalStatus["BLOCKED"] = "blocked";
})(ApprovalStatus || (exports.ApprovalStatus = ApprovalStatus = {}));
// Approval type enum
var ApprovalType;
(function (ApprovalType) {
    ApprovalType["CORPORATE"] = "corporate";
    ApprovalType["RECRUITER"] = "recruiter";
    ApprovalType["TRAINER"] = "trainer";
    ApprovalType["JOBSEEKER"] = "jobseeker";
    ApprovalType["JOB"] = "job";
    ApprovalType["TRAINING"] = "training";
})(ApprovalType || (exports.ApprovalType = ApprovalType = {}));
// Approval schema
const ApprovalSchema = new mongoose_1.Schema({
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
        type: mongoose_1.default.Schema.Types.ObjectId,
        required: true,
        index: true
    },
    applicantType: {
        type: String,
        required: true,
        index: true
    },
    data: {
        type: mongoose_1.Schema.Types.Mixed,
        required: true
    },
    originalData: {
        type: mongoose_1.Schema.Types.Mixed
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
        type: mongoose_1.default.Schema.Types.ObjectId,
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
    ref: function () {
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
ApprovalSchema.methods.updateStatus = function (status, reviewedBy, notes, rejectionReason) {
    this.status = status;
    this.reviewedAt = new Date();
    this.reviewedBy = reviewedBy;
    this.version += 1;
    if (notes)
        this.reviewerNotes = notes;
    if (rejectionReason)
        this.rejectionReason = rejectionReason;
};
// Method to update approval data
ApprovalSchema.methods.updateData = function (newData) {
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
ApprovalSchema.statics.getPendingByType = function (type) {
    return this.find({
        type,
        status: ApprovalStatus.PENDING,
        isActive: true
    }).sort({ submittedAt: -1 });
};
// Static method to get approval statistics
ApprovalSchema.statics.getApprovalStats = function () {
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
exports.default = mongoose_1.default.model('Approval', ApprovalSchema);

import { ApprovalType, ApprovalStatus } from '../../../DataTypes/Models/Approval';
import mongoose from 'mongoose';

// Create approval request
export interface CreateApprovalRequest {
    type: ApprovalType;
    applicantId: mongoose.Types.ObjectId;
    applicantType: string;
    // data will be fetched from the database using applicantId and applicantType
}

// Update approval request (for editing unapproved data)
export interface UpdateApprovalRequest {
    data: any;
    notes?: string;
}

// Review approval request (approve/reject/hold/block)
export interface ReviewApprovalRequest {
    status: 'approved' | 'rejected' | 'hold' | 'blocked';
    reviewerNotes?: string;
    rejectionReason?: string;
    holdMessage?: string;
}

// Approval list query request
export interface ApprovalListRequest {
    page?: number;
    limit?: number;
    type?: ApprovalType;
    status?: ApprovalStatus;
    applicantType?: string;
    search?: string;
    sortBy?: 'submittedAt' | 'reviewedAt' | 'type' | 'status';
    sortOrder?: 'asc' | 'desc';
    dateFrom?: string;
    dateTo?: string;
}

// Bulk approval request
export interface BulkApprovalRequest {
    approvalIds: mongoose.Types.ObjectId[];
    status: 'approved' | 'rejected' | 'hold';
    reviewerNotes?: string;
    rejectionReason?: string;
    holdMessage?: string;
}

// Approval statistics request
export interface ApprovalStatsRequest {
    type?: ApprovalType;
    dateFrom?: string;
    dateTo?: string;
}

// Approval export request
export interface ApprovalExportRequest {
    type?: ApprovalType;
    status?: ApprovalStatus;
    format: 'csv' | 'excel' | 'pdf';
    dateFrom?: string;
    dateTo?: string;
}

import { ApprovalType, ApprovalStatus } from '../../../DataTypes/Models/Approval';
import mongoose from 'mongoose';

// Base approval response
export interface ApprovalBaseResponse {
    _id: string;
    type: ApprovalType;
    status: ApprovalStatus;
    applicantId: string;
    applicantType: string;
    data: any;
    originalData?: any;
    submittedAt: string;
    reviewedAt?: string;
    reviewedBy?: string;
    reviewerNotes?: string;
    rejectionReason?: string;
    version: number;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

// Create approval response
export interface CreateApprovalResponse {
    approval: ApprovalBaseResponse;
    message: string;
}

// Update approval response
export interface UpdateApprovalResponse {
    approval: ApprovalBaseResponse;
    message: string;
}

// Review approval response
export interface ReviewApprovalResponse {
    approval: ApprovalBaseResponse;
    message: string;
    action: string;
}

// Approval list response
export interface ApprovalListResponse {
    approvals: ApprovalBaseResponse[];
    pagination: {
        currentPage: number;
        totalPages: number;
        totalApprovals: number;
        hasNextPage: boolean;
        hasPrevPage: boolean;
    };
    filters: {
        type?: ApprovalType;
        status?: ApprovalStatus;
        applicantType?: string;
        search?: string;
    };
}

// Approval statistics response
export interface ApprovalStatsResponse {
    totalApprovals: number;
    pendingApprovals: number;
    approvedApprovals: number;
    rejectedApprovals: number;
    holdApprovals: number;
    blockedApprovals: number;
    typeDistribution: {
        type: ApprovalType;
        pending: number;
        approved: number;
        rejected: number;
        hold: number;
        blocked: number;
        total: number;
    }[];
    recentActivity: ApprovalBaseResponse[];
    weeklyStats: {
        week: string;
        pending: number;
        approved: number;
        rejected: number;
        hold: number;
        blocked: number;
    }[];
    monthlyStats: {
        month: string;
        pending: number;
        approved: number;
        rejected: number;
        hold: number;
        blocked: number;
    }[];
}

// Bulk approval response
export interface BulkApprovalResponse {
    successful: number;
    failed: number;
    results: {
        approvalId: string;
        success: boolean;
        message: string;
    }[];
    message: string;
}

// Approval details response (with applicant info)
export interface ApprovalDetailsResponse extends ApprovalBaseResponse {
    applicant: {
        _id: string;
        name: string;
        email: string;
        type: string;
        status?: string;
        createdAt: string;
    };
    reviewer?: {
        _id: string;
        firstName: string;
        lastName: string;
        email: string;
        adminType: string;
    };
}

// Approval export response
export interface ApprovalExportResponse {
    downloadUrl: string;
    fileName: string;
    format: string;
    recordCount: number;
    generatedAt: string;
    expiresAt: string;
}

// Approval dashboard response
export interface ApprovalDashboardResponse {
    stats: ApprovalStatsResponse;
    recentApprovals: ApprovalBaseResponse[];
    pendingByType: {
        type: ApprovalType;
        count: number;
        oldestSubmission: string;
    }[];
    reviewerActivity: {
        reviewerId: string;
        reviewerName: string;
        approvalsReviewed: number;
        lastActivity: string;
    }[];
}

// Approval notification response
export interface ApprovalNotificationResponse {
    notifications: {
        id: string;
        type: 'new_submission' | 'status_change' | 'review_required';
        title: string;
        message: string;
        approvalId: string;
        applicantId: string;
        applicantType: string;
        createdAt: string;
        isRead: boolean;
    }[];
    unreadCount: number;
}

// Approval search response
export interface ApprovalSearchResponse {
    approvals: ApprovalBaseResponse[];
    totalResults: number;
    searchQuery: string;
    filters: {
        type?: ApprovalType;
        status?: ApprovalStatus;
        applicantType?: string;
        dateRange?: {
            from: string;
            to: string;
        };
    };
}

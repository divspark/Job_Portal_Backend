import { Document, ObjectId } from 'mongoose';

export type RecipientType = 'jobseeker' | 'recruiter' | 'trainer' | 'corporate' | 'admin' | 'super-admin' | 'referee';
export type SenderType = 'jobseeker' | 'recruiter' | 'trainer' | 'corporate' | 'admin' | 'super-admin' | 'referee' | 'system';
export type NotificationType = 'info' | 'success' | 'warning' | 'error' | 'system' | 'approval' | 'application' | 'profile' | 'job' | 'training';
export type NotificationCategory = 'general' | 'approval' | 'application' | 'profile_update' | 'job_related' | 'training_related' | 'system_alert' | 'admin_action';
export type NotificationPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface NotificationModelType extends Document {
    // Core Fields
    messageId: string;
    messageContent: string;
    recipientId: ObjectId;
    recipientType: RecipientType;
    senderId: ObjectId;
    senderType: SenderType;
    
    // Notification Details
    notificationType: NotificationType;
    category: NotificationCategory;
    priority: NotificationPriority;
    
    // Status Fields
    isRead: boolean;
    readAt?: Date;
    isActive: boolean;
    
    // Additional Data
    metadata?: Record<string, any>;
    expiresAt?: Date;
    
    // Virtual Fields
    timeAgo: string;
    
    // Methods
    markAsRead(): Promise<this>;
    markAsUnread(): Promise<this>;
    toggleReadStatus(): Promise<this>;
    
    // Timestamps
    createdAt: Date;
    updatedAt: Date;
}

export interface NotificationStats {
    total: number;
    unread: number;
    read: number;
    byType: Array<{
        type: NotificationType;
        count: number;
        unread: number;
    }>;
    byCategory: Array<{
        category: NotificationCategory;
        count: number;
        unread: number;
    }>;
    byPriority: Array<{
        priority: NotificationPriority;
        count: number;
        unread: number;
    }>;
}

export interface NotificationSummary {
    _id: string;
    messageId: string;
    messageContent: string;
    notificationType: NotificationType;
    category: NotificationCategory;
    priority: NotificationPriority;
    isRead: boolean;
    readAt?: Date;
    timeAgo: string;
    sender?: {
        _id: string;
        firstName: string;
        lastName: string;
        email: string;
    };
    metadata?: Record<string, any>;
    createdAt: Date;
}

export interface NotificationListResponse {
    notifications: NotificationSummary[];
    pagination: {
        currentPage: number;
        totalPages: number;
        totalNotifications: number;
        limit: number;
        hasNextPage: boolean;
        hasPrevPage: boolean;
    };
    unreadCount: number;
}

import { NotificationSummary, NotificationStats } from '../../Models/Notification';

// Create Notification Response
export interface CreateNotificationResponse {
    status: boolean;
    message: string;
    data: {
        notification: {
            _id: string;
            messageId: string;
            messageContent: string;
            recipientId: string;
            recipientType: string;
            senderId: string;
            senderType: string;
            notificationType: string;
            category: string;
            priority: string;
            isRead: boolean;
            isActive: boolean;
            metadata?: Record<string, any>;
            expiresAt?: string;
            createdAt: string;
            updatedAt: string;
        };
    };
}

// Bulk Create Notifications Response
export interface BulkCreateNotificationsResponse {
    status: boolean;
    message: string;
    data: {
        created: number;
        failed: number;
        notifications: Array<{
            _id: string;
            messageId: string;
            recipientId: string;
            recipientType: string;
        }>;
        errors?: Array<{
            messageId: string;
            error: string;
        }>;
    };
}

// Get Notifications Response
export interface GetNotificationsResponse {
    status: boolean;
    message: string;
    data: NotificationSummary[];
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

// Toggle Read Status Response
export interface ToggleReadStatusResponse {
    status: boolean;
    message: string;
    data: {
        notificationId: string;
        isRead: boolean;
        readAt?: string;
    };
}

// Mark All as Read Response
export interface MarkAllAsReadResponse {
    status: boolean;
    message: string;
    data: {
        updatedCount: number;
        unreadCount: number;
    };
}

// Get Notification Stats Response
export interface GetNotificationStatsResponse {
    status: boolean;
    message: string;
    data: {
        statistics: NotificationStats;
    };
}

// Delete Notification Response
export interface DeleteNotificationResponse {
    status: boolean;
    message: string;
    data: {
        deletedNotificationId: string;
        remainingCount: number;
    };
}

// Update Notification Response
export interface UpdateNotificationResponse {
    status: boolean;
    message: string;
    data: {
        notification: {
            _id: string;
            messageId: string;
            priority: string;
            metadata?: Record<string, any>;
            isActive: boolean;
            updatedAt: string;
        };
    };
}

// Get Unread Count Response
export interface GetUnreadCountResponse {
    status: boolean;
    message: string;
    data: {
        unreadCount: number;
    };
}

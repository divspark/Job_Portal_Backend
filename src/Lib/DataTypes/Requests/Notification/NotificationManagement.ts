import { RecipientType, SenderType, NotificationType, NotificationCategory, NotificationPriority } from '../../Models/Notification';

// Create Notification Request
export interface CreateNotificationRequest {
    messageId: string;
    messageContent: string;
    senderId: string;
    senderType: SenderType;
    notificationType: NotificationType;
    category: NotificationCategory;
    priority?: NotificationPriority;
    metadata?: Record<string, any>;
    expiresAt?: Date;
}

// Bulk Create Notifications Request
export interface BulkCreateNotificationsRequest {
    notifications: Array<{
        messageId: string;
        messageContent: string;
        senderId: string;
        senderType: SenderType;
        notificationType: NotificationType;
        category: NotificationCategory;
        priority?: NotificationPriority;
        metadata?: Record<string, any>;
        expiresAt?: Date;
    }>;
}

// Get Notifications Request
export interface GetNotificationsRequest {
    page?: number;
    limit?: number;
    isRead?: boolean;
    notificationType?: NotificationType;
    category?: NotificationCategory;
    priority?: NotificationPriority;
    isActive?: boolean;
    sortBy?: 'createdAt' | 'priority' | 'notificationType' | 'category';
    sortOrder?: 'asc' | 'desc';
}

// Toggle Read Status Request
export interface ToggleReadStatusRequest {
    notificationId: string;
}

// Mark All as Read Request
export interface MarkAllAsReadRequest {
    // No additional fields needed - uses authenticated user's ID and type
}

// Get Notification Stats Request
export interface GetNotificationStatsRequest {
    // No additional fields needed - uses authenticated user's ID and type
}

// Delete Notification Request
export interface DeleteNotificationRequest {
    notificationId: string;
}

// Update Notification Request
export interface UpdateNotificationRequest {
    notificationId: string;
    priority?: NotificationPriority;
    metadata?: Record<string, any>;
    isActive?: boolean;
}

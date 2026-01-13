import mongoose, { Schema, Document } from 'mongoose';
import { NotificationModelType } from '../Lib/DataTypes/Models/Notification';

const NotificationSchema = new Schema<NotificationModelType>(
    {
        messageId: {
            type: String,
            required: true,
            trim: true,
            index: true
        },
        messageContent: {
            type: String,
            required: true,
            trim: true
        },
        recipientId: {
            type: Schema.Types.ObjectId,
            required: true,
            index: true
        },
        recipientType: {
            type: String,
            required: true,
            enum: ['jobseeker', 'recruiter', 'trainer', 'corporate', 'admin', 'super-admin', 'referee'],
            index: true
        },
        senderId: {
            type: Schema.Types.ObjectId,
            required: true
        },
        senderType: {
            type: String,
            required: true,
            enum: ['jobseeker', 'recruiter', 'trainer', 'corporate', 'admin', 'super-admin', 'referee', 'system']
        },
        notificationType: {
            type: String,
            required: true,
            enum: ['info', 'success', 'warning', 'error', 'system', 'approval', 'application', 'profile', 'job', 'training'],
            index: true
        },
        category: {
            type: String,
            required: true,
            enum: ['general', 'approval', 'application', 'profile_update', 'job_related', 'training_related', 'system_alert', 'admin_action'],
            index: true
        },
        priority: {
            type: String,
            required: true,
            enum: ['low', 'medium', 'high', 'urgent'],
            default: 'medium',
            index: true
        },
        isRead: {
            type: Boolean,
            default: false,
            index: true
        },
        readAt: {
            type: Date
        },
        isActive: {
            type: Boolean,
            default: true,
            index: true
        },
        metadata: {
            type: Schema.Types.Mixed,
            default: {}
        },
        expiresAt: {
            type: Date,
            index: { expireAfterSeconds: 0 }
        }
    },
    {
        timestamps: true,
        versionKey: false
    }
);

// Compound indexes for better query performance
NotificationSchema.index({ recipientId: 1, recipientType: 1 });
NotificationSchema.index({ recipientId: 1, isRead: 1 });
NotificationSchema.index({ recipientId: 1, isActive: 1 });
NotificationSchema.index({ recipientId: 1, notificationType: 1 });
NotificationSchema.index({ recipientId: 1, category: 1 });
NotificationSchema.index({ recipientId: 1, priority: 1 });
NotificationSchema.index({ recipientId: 1, createdAt: -1 });

// Virtual for time since creation
NotificationSchema.virtual('timeAgo').get(function() {
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - this.createdAt.getTime()) / 1000);
    
    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 86400)}d ago`;
    return `${Math.floor(diffInSeconds / 2592000)}mo ago`;
});

// Method to mark as read
NotificationSchema.methods.markAsRead = function() {
    this.isRead = true;
    this.readAt = new Date();
    return this.save();
};

// Method to mark as unread
NotificationSchema.methods.markAsUnread = function() {
    this.isRead = false;
    this.readAt = undefined;
    return this.save();
};

// Method to toggle read status
NotificationSchema.methods.toggleReadStatus = function() {
    this.isRead = !this.isRead;
    if (this.isRead) {
        this.readAt = new Date();
    } else {
        this.readAt = undefined;
    }
    return this.save();
};

// Static method to get notifications for a user
NotificationSchema.statics.getUserNotifications = function(recipientId: string, recipientType: string, options: any = {}) {
    const {
        page = 1,
        limit = 20,
        isRead,
        notificationType,
        category,
        priority,
        isActive = true,
        sortBy = 'createdAt',
        sortOrder = 'desc'
    } = options;

    const filter: any = {
        recipientId,
        recipientType,
        isActive
    };

    if (isRead !== undefined) filter.isRead = isRead;
    if (notificationType) filter.notificationType = notificationType;
    if (category) filter.category = category;
    if (priority) filter.priority = priority;

    const sort: any = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const skip = (page - 1) * limit;

    return this.find(filter)
        .populate('senderId', 'firstName lastName email')
        .sort(sort)
        .skip(skip)
        .limit(limit);
};

// Static method to get unread count
NotificationSchema.statics.getUnreadCount = function(recipientId: string, recipientType: string) {
    return this.countDocuments({
        recipientId,
        recipientType,
        isRead: false,
        isActive: true
    });
};

// Static method to mark all as read
NotificationSchema.statics.markAllAsRead = function(recipientId: string, recipientType: string) {
    return this.updateMany(
        {
            recipientId,
            recipientType,
            isRead: false,
            isActive: true
        },
        {
            $set: {
                isRead: true,
                readAt: new Date()
            }
        }
    );
};

// Static method to get notification statistics
NotificationSchema.statics.getNotificationStats = function(recipientId: string, recipientType: string) {
    return this.aggregate([
        {
            $match: {
                recipientId: new mongoose.Types.ObjectId(recipientId),
                recipientType,
                isActive: true
            }
        },
        {
            $group: {
                _id: null,
                total: { $sum: 1 },
                unread: {
                    $sum: { $cond: [{ $eq: ['$isRead', false] }, 1, 0] }
                },
                read: {
                    $sum: { $cond: [{ $eq: ['$isRead', true] }, 1, 0] }
                },
                byType: {
                    $push: {
                        type: '$notificationType',
                        isRead: '$isRead'
                    }
                },
                byCategory: {
                    $push: {
                        category: '$category',
                        isRead: '$isRead'
                    }
                },
                byPriority: {
                    $push: {
                        priority: '$priority',
                        isRead: '$isRead'
                    }
                }
            }
        }
    ]);
};

const NotificationModel = mongoose.model<NotificationModelType>('Notification', NotificationSchema);

export default NotificationModel;

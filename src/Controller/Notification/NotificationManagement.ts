import { Request, Response } from 'express';
import mongoose from 'mongoose';
import NotificationModel from '../../Model/Notification';
import { Res } from '../../Lib/DataTypes/Common';
import { ResponseCode } from '../../Lib/Utils/ResponseCode';
import { dbError } from '../../Lib/Utils/ErrorHandler';
import {
    CreateNotificationRequest,
    BulkCreateNotificationsRequest,
    GetNotificationsRequest,
    ToggleReadStatusRequest,
    MarkAllAsReadRequest,
    GetNotificationStatsRequest,
    DeleteNotificationRequest,
    UpdateNotificationRequest
} from '../../Lib/DataTypes/Requests/Notification/NotificationManagement';

// Create a single notification
const createNotification = (
    req: Request,
    res: Response<Res<any>>
): void => {
    try {
        const {
            messageId,
            messageContent,
            senderId,
            senderType,
            notificationType,
            category,
            priority = 'medium',
            metadata,
            expiresAt
        }: CreateNotificationRequest = req.body;

        const userId = req.User!._id;
        const userRole = req.User!.role;

        // Create notifications for both the authenticated user and super admin
        const notifications = [
            {
                messageId,
                messageContent,
                recipientId: new mongoose.Types.ObjectId(userId),
                recipientType: userRole,
                senderId: new mongoose.Types.ObjectId(senderId),
                senderType,
                notificationType,
                category,
                priority,
                metadata: metadata || {},
                expiresAt: expiresAt ? new Date(expiresAt) : undefined
            }
        ];

        // Add super admin notification if the user is not super admin
        if (userRole !== 'super-admin') {
            // Find super admin ID (assuming there's at least one super admin)
            const UserModel = require('../../Model/User').default;
            UserModel.findOne({ role: 'super-admin' })
                .then((superAdmin: any) => {
                    if (superAdmin) {
                        notifications.push({
                            messageId,
                            messageContent,
                            recipientId: superAdmin._id,
                            recipientType: 'super-admin',
                            senderId: new mongoose.Types.ObjectId(senderId),
                            senderType,
                            notificationType,
                            category,
                            priority,
                            metadata: metadata || {},
                            expiresAt: expiresAt ? new Date(expiresAt) : undefined
                        });
                    }
                    
                    // Create all notifications
                    return NotificationModel.insertMany(notifications);
                })
                .then((savedNotifications: any) => {
                    res.status(ResponseCode.SUCCESS).json({
                        status: true,
                        message: 'Notifications created successfully',
                        data: {
                            created: savedNotifications.length,
                            notifications: savedNotifications.map((notif: any) => ({
                                _id: notif._id.toString(),
                                messageId: notif.messageId,
                                messageContent: notif.messageContent,
                                recipientId: notif.recipientId.toString(),
                                recipientType: notif.recipientType,
                                senderId: notif.senderId.toString(),
                                senderType: notif.senderType,
                                notificationType: notif.notificationType,
                                category: notif.category,
                                priority: notif.priority,
                                isRead: notif.isRead,
                                isActive: notif.isActive,
                                metadata: notif.metadata,
                                expiresAt: notif.expiresAt?.toISOString(),
                                createdAt: notif.createdAt.toISOString(),
                                updatedAt: notif.updatedAt.toISOString()
                            }))
                        }
                    });
                })
                .catch((error: any) => dbError(error, res));
        } else {
            // User is super admin, only create notification for them
            const notification = new NotificationModel(notifications[0]);
            notification.save()
                .then((savedNotification) => {
                    res.status(ResponseCode.SUCCESS).json({
                        status: true,
                        message: 'Notification created successfully',
                        data: {
                            created: 1,
                            notifications: [{
                                _id: (savedNotification as any)._id.toString(),
                                messageId: savedNotification.messageId,
                                messageContent: savedNotification.messageContent,
                                recipientId: savedNotification.recipientId.toString(),
                                recipientType: savedNotification.recipientType,
                                senderId: savedNotification.senderId.toString(),
                                senderType: savedNotification.senderType,
                                notificationType: savedNotification.notificationType,
                                category: savedNotification.category,
                                priority: savedNotification.priority,
                                isRead: savedNotification.isRead,
                                isActive: savedNotification.isActive,
                                metadata: savedNotification.metadata,
                                expiresAt: savedNotification.expiresAt?.toISOString(),
                                createdAt: savedNotification.createdAt.toISOString(),
                                updatedAt: savedNotification.updatedAt.toISOString()
                            }]
                        }
                    });
                })
                .catch((error: any) => dbError(error, res));
        }
    } catch (error: any) {
        res.status(ResponseCode.SERVER_ERROR).json({
            status: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Create multiple notifications in bulk
const bulkCreateNotifications = async (
    req: Request,
    res: Response<Res<any>>
): Promise<void> => {
    try {
        const { notifications }: BulkCreateNotificationsRequest = req.body;

        const userId = req.User!._id;
        const userRole = req.User!.role;

        // Create notification data for both user and super admin for each notification
        const notificationData: any[] = [];
        
        // Find super admin ID first
        const UserModel = require('../../Model/User').default;
        const superAdmin = await UserModel.findOne({ role: 'super-admin' });
        
        notifications.forEach(notif => {
            // Add notification for the authenticated user
            notificationData.push({
                messageId: notif.messageId,
                messageContent: notif.messageContent,
                recipientId: new mongoose.Types.ObjectId(userId),
                recipientType: userRole,
                senderId: new mongoose.Types.ObjectId(notif.senderId),
                senderType: notif.senderType,
                notificationType: notif.notificationType,
                category: notif.category,
                priority: notif.priority || 'medium',
                metadata: notif.metadata || {},
                expiresAt: notif.expiresAt ? new Date(notif.expiresAt) : undefined
            });

            // Add notification for super admin if user is not super admin
            if (userRole !== 'super-admin' && superAdmin) {
                notificationData.push({
                    messageId: notif.messageId,
                    messageContent: notif.messageContent,
                    recipientId: superAdmin._id,
                    recipientType: 'super-admin',
                    senderId: new mongoose.Types.ObjectId(notif.senderId),
                    senderType: notif.senderType,
                    notificationType: notif.notificationType,
                    category: notif.category,
                    priority: notif.priority || 'medium',
                    metadata: notif.metadata || {},
                    expiresAt: notif.expiresAt ? new Date(notif.expiresAt) : undefined
                });
            }
        });

        NotificationModel.insertMany(notificationData, { ordered: false })
            .then((savedNotifications) => {
                res.status(ResponseCode.SUCCESS).json({
                    status: true,
                    message: 'Notifications created successfully',
                    data: {
                        created: savedNotifications.length,
                        failed: notifications.length - savedNotifications.length,
                        notifications: savedNotifications.map((notif: any) => ({
                            _id: notif._id.toString(),
                            messageId: notif.messageId,
                            recipientId: notif.recipientId.toString(),
                            recipientType: notif.recipientType
                        }))
                    }
                });
            })
            .catch((error: any) => {
                // Handle partial success
                if (error.name === 'BulkWriteError') {
                    const created = error.result.insertedCount;
                    const failed = notifications.length - created;
                    
                    res.status(ResponseCode.SUCCESS).json({
                        status: true,
                        message: 'Some notifications created successfully',
                        data: {
                            created,
                            failed,
                            notifications: [],
                            errors: error.writeErrors?.map((err: any) => ({
                                messageId: err.op.messageId,
                                error: err.errmsg
                            })) || []
                        }
                    });
                } else {
                    dbError(error, res);
                }
            });
    } catch (error: any) {
        res.status(ResponseCode.SERVER_ERROR).json({
            status: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Get notifications for the authenticated user
const getNotifications = (
    req: Request,
    res: Response<Res<any>>
): void => {
    try {
        const userId = req.User!._id;
        const userRole = req.User!.role;
        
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
        }: GetNotificationsRequest = req.query;

        const options = {
            page: parseInt(String(page)),
            limit: parseInt(String(limit)),
            isRead,
            notificationType,
            category,
            priority,
            isActive
        };

        // Build filter
        const filter: any = {
            recipientId: userId,
            recipientType: userRole,
            isActive
        };

        if (isRead !== undefined) filter.isRead = isRead;
        if (notificationType) filter.notificationType = notificationType;
        if (category) filter.category = category;
        if (priority) filter.priority = priority;

        // Get notifications with pagination
        const skip = (options.page - 1) * options.limit;
        
        Promise.all([
            NotificationModel.find(filter)
                .populate('senderId', 'firstName lastName email')
                .sort({ [sortBy]: sortOrder === 'desc' ? -1 : 1 })
                .skip(skip)
                .limit(options.limit),
            NotificationModel.countDocuments(filter),
            NotificationModel.countDocuments({ recipientId: userId, recipientType: userRole, isActive: true, isRead: false })
        ])
            .then(([notifications, totalNotifications, unreadCount]) => {
                const totalPages = Math.ceil(totalNotifications / options.limit);

                // Format notifications
                const formattedNotifications = notifications.map((notif: any) => ({
                    _id: notif._id.toString(),
                    messageId: notif.messageId,
                    messageContent: notif.messageContent,
                    notificationType: notif.notificationType,
                    category: notif.category,
                    priority: notif.priority,
                    isRead: notif.isRead,
                    readAt: notif.readAt?.toISOString(),
                    timeAgo: notif.timeAgo,
                    sender: notif.senderId ? {
                        _id: notif.senderId._id.toString(),
                        firstName: notif.senderId.firstName,
                        lastName: notif.senderId.lastName,
                        email: notif.senderId.email
                    } : null,
                    metadata: notif.metadata,
                    createdAt: notif.createdAt.toISOString()
                }));

                res.status(ResponseCode.SUCCESS).json({
                    status: true,
                    message: 'Notifications retrieved successfully',
                    data: {
                        notifications: formattedNotifications,
                        pagination: {
                            currentPage: options.page,
                            totalPages,
                            total: totalNotifications,
                            limit: options.limit,
                            hasNextPage: options.page < totalPages,
                            hasPrevPage: options.page > 1
                        },
                        unreadCount
                    }
                });
            })
            .catch((error: any) => dbError(error, res));
    } catch (error: any) {
        res.status(ResponseCode.SERVER_ERROR).json({
            status: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Toggle read status of a notification
const toggleReadStatus = (
    req: Request,
    res: Response<Res<any>>
): void => {
    try {
        const { notificationId }: ToggleReadStatusRequest = req.body;
        const userId = req.User!._id;
        const userRole = req.User!.role;

        NotificationModel.findOne({
            _id: notificationId,
            recipientId: userId,
            recipientType: userRole
        })
            .then((notification) => {
                if (!notification) {
                    res.status(ResponseCode.NOT_FOUND_ERROR).json({
                        status: false,
                        message: 'Notification not found'
                    });
                    return;
                }

                notification.toggleReadStatus()
                    .then((updatedNotification) => {
                        res.status(ResponseCode.SUCCESS).json({
                            status: true,
                            message: 'Notification status updated successfully',
                            data: {
                                notificationId: (updatedNotification as any)._id.toString(),
                                isRead: updatedNotification.isRead,
                                readAt: updatedNotification.readAt?.toISOString()
                            }
                        });
                    })
                    .catch((error: any) => dbError(error, res));
            })
            .catch((error: any) => dbError(error, res));
    } catch (error: any) {
        res.status(ResponseCode.SERVER_ERROR).json({
            status: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Mark all notifications as read for the authenticated user
const markAllAsRead = (
    req: Request,
    res: Response<Res<any>>
): void => {
    try {
        const userId = req.User!._id;
        const userRole = req.User!.role;

        (NotificationModel as any).markAllAsRead(userId, userRole)
            .then(async (result: any) => {
                const unreadCount = await (NotificationModel as any).getUnreadCount(userId, userRole);
                
                res.status(ResponseCode.SUCCESS).json({
                    status: true,
                    message: 'All notifications marked as read',
                    data: {
                        updatedCount: result.modifiedCount,
                        unreadCount
                    }
                });
            })
            .catch((error: any) => dbError(error, res));
    } catch (error: any) {
        res.status(ResponseCode.SERVER_ERROR).json({
            status: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Get notification statistics for the authenticated user
const getNotificationStats = (
    req: Request,
    res: Response<Res<any>>
): void => {
    try {
        const userId = req.User!._id;
        const userRole = req.User!.role;

        (NotificationModel as any).getNotificationStats(userId, userRole)
            .then((stats: any[]) => {
                if (stats.length === 0) {
                    res.status(ResponseCode.SUCCESS).json({
                        status: true,
                        message: 'Notification statistics retrieved successfully',
                        data: {
                            statistics: {
                                total: 0,
                                unread: 0,
                                read: 0,
                                byType: [],
                                byCategory: [],
                                byPriority: []
                            }
                        }
                    });
                    return;
                }

                const stat = stats[0];
                
                // Process byType
                const byTypeMap = new Map();
                stat.byType.forEach((item: any) => {
                    if (!byTypeMap.has(item.type)) {
                        byTypeMap.set(item.type, { type: item.type, count: 0, unread: 0 });
                    }
                    const entry = byTypeMap.get(item.type);
                    entry.count++;
                    if (!item.isRead) entry.unread++;
                });

                // Process byCategory
                const byCategoryMap = new Map();
                stat.byCategory.forEach((item: any) => {
                    if (!byCategoryMap.has(item.category)) {
                        byCategoryMap.set(item.category, { category: item.category, count: 0, unread: 0 });
                    }
                    const entry = byCategoryMap.get(item.category);
                    entry.count++;
                    if (!item.isRead) entry.unread++;
                });

                // Process byPriority
                const byPriorityMap = new Map();
                stat.byPriority.forEach((item: any) => {
                    if (!byPriorityMap.has(item.priority)) {
                        byPriorityMap.set(item.priority, { priority: item.priority, count: 0, unread: 0 });
                    }
                    const entry = byPriorityMap.get(item.priority);
                    entry.count++;
                    if (!item.isRead) entry.unread++;
                });

                res.status(ResponseCode.SUCCESS).json({
                    status: true,
                    message: 'Notification statistics retrieved successfully',
                    data: {
                        statistics: {
                            total: stat.total,
                            unread: stat.unread,
                            read: stat.read,
                            byType: Array.from(byTypeMap.values()),
                            byCategory: Array.from(byCategoryMap.values()),
                            byPriority: Array.from(byPriorityMap.values())
                        }
                    }
                });
            })
            .catch((error: any) => dbError(error, res));
    } catch (error: any) {
        res.status(ResponseCode.SERVER_ERROR).json({
            status: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Get unread count for the authenticated user
const getUnreadCount = (
    req: Request,
    res: Response<Res<any>>
): void => {
    try {
        const userId = req.User!._id;
        const userRole = req.User!.role;

        (NotificationModel as any).getUnreadCount(userId, userRole)
            .then((count: number) => {
                res.status(ResponseCode.SUCCESS).json({
                    status: true,
                    message: 'Unread count retrieved successfully',
                    data: {
                        unreadCount: count
                    }
                });
            })
            .catch((error: any) => dbError(error, res));
    } catch (error: any) {
        res.status(ResponseCode.SERVER_ERROR).json({
            status: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Delete a notification
const deleteNotification = (
    req: Request,
    res: Response<Res<any>>
): void => {
    try {
        const { notificationId }: DeleteNotificationRequest = req.body;
        const userId = req.User!._id;
        const userRole = req.User!.role;

        NotificationModel.findOneAndDelete({
            _id: notificationId,
            recipientId: userId,
            recipientType: userRole
        })
            .then(async (deletedNotification) => {
                if (!deletedNotification) {
                    res.status(ResponseCode.NOT_FOUND_ERROR).json({
                        status: false,
                        message: 'Notification not found'
                    });
                    return;
                }

                const remainingCount = await NotificationModel.countDocuments({
                    recipientId: userId,
                    recipientType: userRole,
                    isActive: true
                });

                res.status(ResponseCode.SUCCESS).json({
                    status: true,
                    message: 'Notification deleted successfully',
                    data: {
                        deletedNotificationId: (deletedNotification as any)._id.toString(),
                        remainingCount
                    }
                });
            })
            .catch((error: any) => dbError(error, res));
    } catch (error: any) {
        res.status(ResponseCode.SERVER_ERROR).json({
            status: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// Update a notification
const updateNotification = (
    req: Request,
    res: Response<Res<any>>
): void => {
    try {
        const { notificationId, priority, metadata, isActive }: UpdateNotificationRequest = req.body;
        const userId = req.User!._id;
        const userRole = req.User!.role;

        const updateData: any = {};
        if (priority !== undefined) updateData.priority = priority;
        if (metadata !== undefined) updateData.metadata = metadata;
        if (isActive !== undefined) updateData.isActive = isActive;

        NotificationModel.findOneAndUpdate(
            {
                _id: notificationId,
                recipientId: userId,
                recipientType: userRole
            },
            updateData,
            { new: true }
        )
            .then((updatedNotification) => {
                if (!updatedNotification) {
                    res.status(ResponseCode.NOT_FOUND_ERROR).json({
                        status: false,
                        message: 'Notification not found'
                    });
                    return;
                }

                res.status(ResponseCode.SUCCESS).json({
                    status: true,
                    message: 'Notification updated successfully',
                    data: {
                        notification: {
                            _id: (updatedNotification as any)._id.toString(),
                            messageId: updatedNotification.messageId,
                            messageContent: updatedNotification.messageContent,
                            priority: updatedNotification.priority,
                            metadata: updatedNotification.metadata,
                            isActive: updatedNotification.isActive,
                            updatedAt: updatedNotification.updatedAt.toISOString()
                        }
                    }
                });
            })
            .catch((error: any) => dbError(error, res));
    } catch (error: any) {
        res.status(ResponseCode.SERVER_ERROR).json({
            status: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

const NotificationManagementController = {
    createNotification,
    bulkCreateNotifications,
    getNotifications,
    toggleReadStatus,
    markAllAsRead,
    getNotificationStats,
    getUnreadCount,
    deleteNotification,
    updateNotification
};

export default NotificationManagementController;

"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const Notification_1 = __importDefault(require("../../Model/Notification"));
const ResponseCode_1 = require("../../Lib/Utils/ResponseCode");
const ErrorHandler_1 = require("../../Lib/Utils/ErrorHandler");
// Create a single notification
const createNotification = (req, res) => {
    try {
        const { messageId, messageContent, senderId, senderType, notificationType, category, priority = 'medium', metadata, expiresAt } = req.body;
        const userId = req.User._id;
        const userRole = req.User.role;
        // Create notifications for both the authenticated user and super admin
        const notifications = [
            {
                messageId,
                messageContent,
                recipientId: new mongoose_1.default.Types.ObjectId(userId),
                recipientType: userRole,
                senderId: new mongoose_1.default.Types.ObjectId(senderId),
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
                .then((superAdmin) => {
                if (superAdmin) {
                    notifications.push({
                        messageId,
                        messageContent,
                        recipientId: superAdmin._id,
                        recipientType: 'super-admin',
                        senderId: new mongoose_1.default.Types.ObjectId(senderId),
                        senderType,
                        notificationType,
                        category,
                        priority,
                        metadata: metadata || {},
                        expiresAt: expiresAt ? new Date(expiresAt) : undefined
                    });
                }
                // Create all notifications
                return Notification_1.default.insertMany(notifications);
            })
                .then((savedNotifications) => {
                res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
                    status: true,
                    message: 'Notifications created successfully',
                    data: {
                        created: savedNotifications.length,
                        notifications: savedNotifications.map((notif) => {
                            var _a;
                            return ({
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
                                expiresAt: (_a = notif.expiresAt) === null || _a === void 0 ? void 0 : _a.toISOString(),
                                createdAt: notif.createdAt.toISOString(),
                                updatedAt: notif.updatedAt.toISOString()
                            });
                        })
                    }
                });
            })
                .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
        }
        else {
            // User is super admin, only create notification for them
            const notification = new Notification_1.default(notifications[0]);
            notification.save()
                .then((savedNotification) => {
                var _a;
                res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
                    status: true,
                    message: 'Notification created successfully',
                    data: {
                        created: 1,
                        notifications: [{
                                _id: savedNotification._id.toString(),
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
                                expiresAt: (_a = savedNotification.expiresAt) === null || _a === void 0 ? void 0 : _a.toISOString(),
                                createdAt: savedNotification.createdAt.toISOString(),
                                updatedAt: savedNotification.updatedAt.toISOString()
                            }]
                    }
                });
            })
                .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
        }
    }
    catch (error) {
        res.status(ResponseCode_1.ResponseCode.SERVER_ERROR).json({
            status: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};
// Create multiple notifications in bulk
const bulkCreateNotifications = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { notifications } = req.body;
        const userId = req.User._id;
        const userRole = req.User.role;
        // Create notification data for both user and super admin for each notification
        const notificationData = [];
        // Find super admin ID first
        const UserModel = require('../../Model/User').default;
        const superAdmin = yield UserModel.findOne({ role: 'super-admin' });
        notifications.forEach(notif => {
            // Add notification for the authenticated user
            notificationData.push({
                messageId: notif.messageId,
                messageContent: notif.messageContent,
                recipientId: new mongoose_1.default.Types.ObjectId(userId),
                recipientType: userRole,
                senderId: new mongoose_1.default.Types.ObjectId(notif.senderId),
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
                    senderId: new mongoose_1.default.Types.ObjectId(notif.senderId),
                    senderType: notif.senderType,
                    notificationType: notif.notificationType,
                    category: notif.category,
                    priority: notif.priority || 'medium',
                    metadata: notif.metadata || {},
                    expiresAt: notif.expiresAt ? new Date(notif.expiresAt) : undefined
                });
            }
        });
        Notification_1.default.insertMany(notificationData, { ordered: false })
            .then((savedNotifications) => {
            res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
                status: true,
                message: 'Notifications created successfully',
                data: {
                    created: savedNotifications.length,
                    failed: notifications.length - savedNotifications.length,
                    notifications: savedNotifications.map((notif) => ({
                        _id: notif._id.toString(),
                        messageId: notif.messageId,
                        recipientId: notif.recipientId.toString(),
                        recipientType: notif.recipientType
                    }))
                }
            });
        })
            .catch((error) => {
            var _a;
            // Handle partial success
            if (error.name === 'BulkWriteError') {
                const created = error.result.insertedCount;
                const failed = notifications.length - created;
                res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
                    status: true,
                    message: 'Some notifications created successfully',
                    data: {
                        created,
                        failed,
                        notifications: [],
                        errors: ((_a = error.writeErrors) === null || _a === void 0 ? void 0 : _a.map((err) => ({
                            messageId: err.op.messageId,
                            error: err.errmsg
                        }))) || []
                    }
                });
            }
            else {
                (0, ErrorHandler_1.dbError)(error, res);
            }
        });
    }
    catch (error) {
        res.status(ResponseCode_1.ResponseCode.SERVER_ERROR).json({
            status: false,
            message: 'Internal server error',
            error: error.message
        });
    }
});
// Get notifications for the authenticated user
const getNotifications = (req, res) => {
    try {
        const userId = req.User._id;
        const userRole = req.User.role;
        const { page = 1, limit = 20, isRead, notificationType, category, priority, isActive = true, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;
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
        const filter = {
            recipientId: userId,
            recipientType: userRole,
            isActive
        };
        if (isRead !== undefined)
            filter.isRead = isRead;
        if (notificationType)
            filter.notificationType = notificationType;
        if (category)
            filter.category = category;
        if (priority)
            filter.priority = priority;
        // Get notifications with pagination
        const skip = (options.page - 1) * options.limit;
        Promise.all([
            Notification_1.default.find(filter)
                .populate('senderId', 'firstName lastName email')
                .sort({ [sortBy]: sortOrder === 'desc' ? -1 : 1 })
                .skip(skip)
                .limit(options.limit),
            Notification_1.default.countDocuments(filter),
            Notification_1.default.countDocuments({ recipientId: userId, recipientType: userRole, isActive: true, isRead: false })
        ])
            .then(([notifications, totalNotifications, unreadCount]) => {
            const totalPages = Math.ceil(totalNotifications / options.limit);
            // Format notifications
            const formattedNotifications = notifications.map((notif) => {
                var _a;
                return ({
                    _id: notif._id.toString(),
                    messageId: notif.messageId,
                    messageContent: notif.messageContent,
                    notificationType: notif.notificationType,
                    category: notif.category,
                    priority: notif.priority,
                    isRead: notif.isRead,
                    readAt: (_a = notif.readAt) === null || _a === void 0 ? void 0 : _a.toISOString(),
                    timeAgo: notif.timeAgo,
                    sender: notif.senderId ? {
                        _id: notif.senderId._id.toString(),
                        firstName: notif.senderId.firstName,
                        lastName: notif.senderId.lastName,
                        email: notif.senderId.email
                    } : null,
                    metadata: notif.metadata,
                    createdAt: notif.createdAt.toISOString()
                });
            });
            res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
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
            .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
    }
    catch (error) {
        res.status(ResponseCode_1.ResponseCode.SERVER_ERROR).json({
            status: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};
// Toggle read status of a notification
const toggleReadStatus = (req, res) => {
    try {
        const { notificationId } = req.body;
        const userId = req.User._id;
        const userRole = req.User.role;
        Notification_1.default.findOne({
            _id: notificationId,
            recipientId: userId,
            recipientType: userRole
        })
            .then((notification) => {
            if (!notification) {
                res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Notification not found'
                });
                return;
            }
            notification.toggleReadStatus()
                .then((updatedNotification) => {
                var _a;
                res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
                    status: true,
                    message: 'Notification status updated successfully',
                    data: {
                        notificationId: updatedNotification._id.toString(),
                        isRead: updatedNotification.isRead,
                        readAt: (_a = updatedNotification.readAt) === null || _a === void 0 ? void 0 : _a.toISOString()
                    }
                });
            })
                .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
        })
            .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
    }
    catch (error) {
        res.status(ResponseCode_1.ResponseCode.SERVER_ERROR).json({
            status: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};
// Mark all notifications as read for the authenticated user
const markAllAsRead = (req, res) => {
    try {
        const userId = req.User._id;
        const userRole = req.User.role;
        Notification_1.default.markAllAsRead(userId, userRole)
            .then((result) => __awaiter(void 0, void 0, void 0, function* () {
            const unreadCount = yield Notification_1.default.getUnreadCount(userId, userRole);
            res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
                status: true,
                message: 'All notifications marked as read',
                data: {
                    updatedCount: result.modifiedCount,
                    unreadCount
                }
            });
        }))
            .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
    }
    catch (error) {
        res.status(ResponseCode_1.ResponseCode.SERVER_ERROR).json({
            status: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};
// Get notification statistics for the authenticated user
const getNotificationStats = (req, res) => {
    try {
        const userId = req.User._id;
        const userRole = req.User.role;
        Notification_1.default.getNotificationStats(userId, userRole)
            .then((stats) => {
            if (stats.length === 0) {
                res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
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
            stat.byType.forEach((item) => {
                if (!byTypeMap.has(item.type)) {
                    byTypeMap.set(item.type, { type: item.type, count: 0, unread: 0 });
                }
                const entry = byTypeMap.get(item.type);
                entry.count++;
                if (!item.isRead)
                    entry.unread++;
            });
            // Process byCategory
            const byCategoryMap = new Map();
            stat.byCategory.forEach((item) => {
                if (!byCategoryMap.has(item.category)) {
                    byCategoryMap.set(item.category, { category: item.category, count: 0, unread: 0 });
                }
                const entry = byCategoryMap.get(item.category);
                entry.count++;
                if (!item.isRead)
                    entry.unread++;
            });
            // Process byPriority
            const byPriorityMap = new Map();
            stat.byPriority.forEach((item) => {
                if (!byPriorityMap.has(item.priority)) {
                    byPriorityMap.set(item.priority, { priority: item.priority, count: 0, unread: 0 });
                }
                const entry = byPriorityMap.get(item.priority);
                entry.count++;
                if (!item.isRead)
                    entry.unread++;
            });
            res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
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
            .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
    }
    catch (error) {
        res.status(ResponseCode_1.ResponseCode.SERVER_ERROR).json({
            status: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};
// Get unread count for the authenticated user
const getUnreadCount = (req, res) => {
    try {
        const userId = req.User._id;
        const userRole = req.User.role;
        Notification_1.default.getUnreadCount(userId, userRole)
            .then((count) => {
            res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
                status: true,
                message: 'Unread count retrieved successfully',
                data: {
                    unreadCount: count
                }
            });
        })
            .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
    }
    catch (error) {
        res.status(ResponseCode_1.ResponseCode.SERVER_ERROR).json({
            status: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};
// Delete a notification
const deleteNotification = (req, res) => {
    try {
        const { notificationId } = req.body;
        const userId = req.User._id;
        const userRole = req.User.role;
        Notification_1.default.findOneAndDelete({
            _id: notificationId,
            recipientId: userId,
            recipientType: userRole
        })
            .then((deletedNotification) => __awaiter(void 0, void 0, void 0, function* () {
            if (!deletedNotification) {
                res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Notification not found'
                });
                return;
            }
            const remainingCount = yield Notification_1.default.countDocuments({
                recipientId: userId,
                recipientType: userRole,
                isActive: true
            });
            res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
                status: true,
                message: 'Notification deleted successfully',
                data: {
                    deletedNotificationId: deletedNotification._id.toString(),
                    remainingCount
                }
            });
        }))
            .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
    }
    catch (error) {
        res.status(ResponseCode_1.ResponseCode.SERVER_ERROR).json({
            status: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};
// Update a notification
const updateNotification = (req, res) => {
    try {
        const { notificationId, priority, metadata, isActive } = req.body;
        const userId = req.User._id;
        const userRole = req.User.role;
        const updateData = {};
        if (priority !== undefined)
            updateData.priority = priority;
        if (metadata !== undefined)
            updateData.metadata = metadata;
        if (isActive !== undefined)
            updateData.isActive = isActive;
        Notification_1.default.findOneAndUpdate({
            _id: notificationId,
            recipientId: userId,
            recipientType: userRole
        }, updateData, { new: true })
            .then((updatedNotification) => {
            if (!updatedNotification) {
                res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Notification not found'
                });
                return;
            }
            res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
                status: true,
                message: 'Notification updated successfully',
                data: {
                    notification: {
                        _id: updatedNotification._id.toString(),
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
            .catch((error) => (0, ErrorHandler_1.dbError)(error, res));
    }
    catch (error) {
        res.status(ResponseCode_1.ResponseCode.SERVER_ERROR).json({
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
exports.default = NotificationManagementController;

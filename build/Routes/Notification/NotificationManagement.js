"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const NotificationManagement_1 = __importDefault(require("../../Controller/Notification/NotificationManagement"));
const NotificationManagementRouter = (0, express_1.Router)();
// Note: Middleware is applied at the main routes level
// Notification CRUD operations
NotificationManagementRouter.post('/', NotificationManagement_1.default.createNotification);
NotificationManagementRouter.post('/bulk', NotificationManagement_1.default.bulkCreateNotifications);
// Get notifications for authenticated user
NotificationManagementRouter.get('/', NotificationManagement_1.default.getNotifications);
NotificationManagementRouter.get('/stats', NotificationManagement_1.default.getNotificationStats);
NotificationManagementRouter.get('/unread-count', NotificationManagement_1.default.getUnreadCount);
// Notification status management
NotificationManagementRouter.patch('/toggle-read', NotificationManagement_1.default.toggleReadStatus);
NotificationManagementRouter.patch('/mark-all-read', NotificationManagement_1.default.markAllAsRead);
// Notification management
NotificationManagementRouter.put('/update', NotificationManagement_1.default.updateNotification);
NotificationManagementRouter.delete('/delete', NotificationManagement_1.default.deleteNotification);
exports.default = NotificationManagementRouter;

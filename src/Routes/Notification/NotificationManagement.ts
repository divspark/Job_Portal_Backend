import { Router } from 'express';
import NotificationManagementController from '../../Controller/Notification/NotificationManagement';

const NotificationManagementRouter: Router = Router();

// Note: Middleware is applied at the main routes level

// Notification CRUD operations
NotificationManagementRouter.post('/', NotificationManagementController.createNotification);
NotificationManagementRouter.post('/bulk', NotificationManagementController.bulkCreateNotifications);

// Get notifications for authenticated user
NotificationManagementRouter.get('/', NotificationManagementController.getNotifications);
NotificationManagementRouter.get('/stats', NotificationManagementController.getNotificationStats);
NotificationManagementRouter.get('/unread-count', NotificationManagementController.getUnreadCount);

// Notification status management
NotificationManagementRouter.patch('/toggle-read', NotificationManagementController.toggleReadStatus);
NotificationManagementRouter.patch('/mark-all-read', NotificationManagementController.markAllAsRead);

// Notification management
NotificationManagementRouter.put('/update', NotificationManagementController.updateNotification);
NotificationManagementRouter.delete('/delete', NotificationManagementController.deleteNotification);

export default NotificationManagementRouter;

import { Router } from 'express';
import AdminManagementController from '../../Controller/Admin/AdminManagement';
import { adminMiddleware, superAdminMiddleware, featurePermissionMiddleware, activeAdminMiddleware } from '../../Lib/Utils/AdminMiddleware';

const AdminManagementRouter: Router = Router();

// Public routes
AdminManagementRouter.post('/login', AdminManagementController.login);
AdminManagementRouter.get('/features', AdminManagementController.getAllFeatures);

// Protected routes - require admin authentication
AdminManagementRouter.use(adminMiddleware);
AdminManagementRouter.use(activeAdminMiddleware);

// Admin profile routes (accessible by all admins)
AdminManagementRouter.get('/profile', AdminManagementController.getProfile);
AdminManagementRouter.put('/profile', AdminManagementController.updateProfile);

// Feature permission check
AdminManagementRouter.get('/permission/:feature', AdminManagementController.checkFeaturePermission);

// Super Admin only routes
AdminManagementRouter.use(superAdminMiddleware);

// Admin management routes
AdminManagementRouter.post('/create', AdminManagementController.createAdmin);
AdminManagementRouter.get('/list', AdminManagementController.getAllAdmins);
AdminManagementRouter.put('/:id', AdminManagementController.updateAdmin);
AdminManagementRouter.delete('/:id', AdminManagementController.deleteAdmin);
AdminManagementRouter.get('/stats', AdminManagementController.getAdminStats);

export default AdminManagementRouter;

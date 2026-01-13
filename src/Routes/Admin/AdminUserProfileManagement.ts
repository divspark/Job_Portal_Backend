import { Router } from 'express';
import AdminUserProfileManagementController from '../../Controller/Admin/AdminUserProfileManagement';

const AdminUserProfileManagementRouter: Router = Router();

// Admin User Profile Management Routes
AdminUserProfileManagementRouter.get('/:userId/profile', AdminUserProfileManagementController.getUserProfile);
AdminUserProfileManagementRouter.put('/:userId/profile', AdminUserProfileManagementController.updateUserProfile);

export default AdminUserProfileManagementRouter;

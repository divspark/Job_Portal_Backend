import { Router } from 'express';
import AdminDashboardController from '../../Controller/Admin/DashboardController';
import { adminMiddleware, activeAdminMiddleware } from '../../Lib/Utils/AdminMiddleware';

const AdminDashboardRouter: Router = Router();

// All routes require admin authentication
AdminDashboardRouter.use(adminMiddleware);
AdminDashboardRouter.use(activeAdminMiddleware);

// Get admin dashboard overview
AdminDashboardRouter.get('/', AdminDashboardController.getDashboardOverview);

export default AdminDashboardRouter;


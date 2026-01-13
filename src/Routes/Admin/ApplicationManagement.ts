import { Router } from 'express';
import ApplicationManagementController from '../../Controller/Admin/ApplicationManagementController';
import { adminMiddleware } from '../../Lib/Utils/AdminMiddleware';
import { activeAdminMiddleware } from '../../Lib/Utils/AdminMiddleware';
import { featurePermissionMiddleware } from '../../Lib/Utils/AdminMiddleware';

const ApplicationManagementRouter: Router = Router();

// All routes require admin authentication and active status
ApplicationManagementRouter.use(adminMiddleware);
ApplicationManagementRouter.use(activeAdminMiddleware);

// Routes that require application-management feature permission
ApplicationManagementRouter.use(featurePermissionMiddleware('application-management'));

// Get all job applications
ApplicationManagementRouter.get('/jobs', ApplicationManagementController.getAllJobApplications);

// Get all training applications
ApplicationManagementRouter.get('/trainings', ApplicationManagementController.getAllTrainingApplications);

// Get applications by job ID
ApplicationManagementRouter.get('/jobs/:jobId', ApplicationManagementController.getApplicationsByJob);

// Get applications by training ID
ApplicationManagementRouter.get('/trainings/:trainingId', ApplicationManagementController.getApplicationsByTraining);

// Update application status
ApplicationManagementRouter.patch('/:applicationId/status', ApplicationManagementController.updateApplicationStatus);

// Bulk update application status
ApplicationManagementRouter.patch('/bulk-status', ApplicationManagementController.bulkUpdateApplicationStatus);

// Get application statistics
ApplicationManagementRouter.get('/stats', ApplicationManagementController.getApplicationStats);

// Get application dashboard
ApplicationManagementRouter.get('/dashboard', ApplicationManagementController.getApplicationDashboard);

// Debug endpoint to check corporate review data
ApplicationManagementRouter.get('/debug/corporate-review', ApplicationManagementController.checkCorporateReviewData);

export default ApplicationManagementRouter;

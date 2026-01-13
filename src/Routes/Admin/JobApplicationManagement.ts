import { Router } from 'express';
import JobApplicationManagementController from '../../Controller/Admin/JobApplicationManagement';
import { adminMiddleware, activeAdminMiddleware, featurePermissionMiddleware } from '../../Lib/Utils/AdminMiddleware';

const JobApplicationManagementRouter: Router = Router();

// All routes require admin authentication and application-management feature permission
JobApplicationManagementRouter.use(adminMiddleware);
JobApplicationManagementRouter.use(activeAdminMiddleware);
JobApplicationManagementRouter.use(featurePermissionMiddleware('application-management'));

// Get all job applications with filters and pagination
JobApplicationManagementRouter.get('/applications', JobApplicationManagementController.getAllJobApplications);

// Get job applications by specific job
JobApplicationManagementRouter.get('/applications/job/:jobId', JobApplicationManagementController.getApplicationsByJob);

// Get job application statistics
JobApplicationManagementRouter.get('/applications/stats', JobApplicationManagementController.getJobApplicationStats);

// Update single job application status (Accept/Reject/Hold)
JobApplicationManagementRouter.put('/applications/:applicationId/status', JobApplicationManagementController.updateJobApplicationStatus);

// Bulk update job application statuses
JobApplicationManagementRouter.put('/applications/bulk/status', JobApplicationManagementController.bulkUpdateJobApplicationStatus);

export default JobApplicationManagementRouter;


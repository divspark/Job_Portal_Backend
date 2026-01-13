import { Router } from 'express';
import JobListManagementController from '../../Controller/Admin/JobListManagement';
import JobEditController from '../../Controller/Admin/JobEditController';
import { adminMiddleware, activeAdminMiddleware, featurePermissionMiddleware } from '../../Lib/Utils/AdminMiddleware';

const JobListManagementRouter: Router = Router();

// All routes require admin authentication and job-management feature permission
JobListManagementRouter.use(adminMiddleware);
JobListManagementRouter.use(activeAdminMiddleware);
JobListManagementRouter.use(featurePermissionMiddleware('job-management'));

// Get all jobs with filters and pagination
JobListManagementRouter.get('/list', JobListManagementController.getAllJobs);

// Get job statistics (must be before /:id to avoid conflict)
JobListManagementRouter.get('/stats/overview', JobListManagementController.getJobStatistics);

// Get jobs by corporate (must be before /:id to avoid conflict)
JobListManagementRouter.get('/corporate/:corporateId', JobListManagementController.getJobsByCorporate);

// Update job status (must be before /:id route for specificity)
JobListManagementRouter.patch('/:id/status', JobEditController.updateJobStatus);

// Edit job (admin can edit any job)
JobListManagementRouter.put('/:id', JobEditController.updateJob);

// Get job details by ID (should be last among /:id routes)
JobListManagementRouter.get('/:id', JobListManagementController.getJobDetails);

export default JobListManagementRouter;

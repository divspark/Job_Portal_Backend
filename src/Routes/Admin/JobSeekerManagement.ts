import { Router } from 'express';
import JobSeekerManagementController from '../../Controller/Admin/JobSeekerManagement';
import { adminMiddleware, featurePermissionMiddleware, activeAdminMiddleware } from '../../Lib/Utils/AdminMiddleware';

const JobSeekerManagementRouter: Router = Router();

// Apply middleware for all routes
JobSeekerManagementRouter.use(adminMiddleware);
JobSeekerManagementRouter.use(activeAdminMiddleware);
JobSeekerManagementRouter.use(featurePermissionMiddleware('jobseeker-management'));

// JobSeeker Management Routes
JobSeekerManagementRouter.get('/list', JobSeekerManagementController.getAllJobSeekers);
JobSeekerManagementRouter.get('/stats', JobSeekerManagementController.getJobSeekerStats);
JobSeekerManagementRouter.get('/:id', JobSeekerManagementController.getJobSeekerById);

export default JobSeekerManagementRouter;

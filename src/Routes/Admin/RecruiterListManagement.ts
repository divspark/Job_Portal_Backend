import { Router } from 'express';
import RecruiterListManagementController from '../../Controller/Admin/RecruiterListManagement';
import { adminMiddleware, activeAdminMiddleware, featurePermissionMiddleware } from '../../Lib/Utils/AdminMiddleware';

const RecruiterListManagementRouter = Router();

// Apply admin middleware to all routes
RecruiterListManagementRouter.use(adminMiddleware);
RecruiterListManagementRouter.use(activeAdminMiddleware);
RecruiterListManagementRouter.use(featurePermissionMiddleware('recruiter-management'));

// Recruiter List Management Routes
RecruiterListManagementRouter.get('/', RecruiterListManagementController.getAllRecruiters);
RecruiterListManagementRouter.get('/stats', RecruiterListManagementController.getRecruiterStats);
RecruiterListManagementRouter.get('/:id', RecruiterListManagementController.getRecruiterDetails);

export default RecruiterListManagementRouter;

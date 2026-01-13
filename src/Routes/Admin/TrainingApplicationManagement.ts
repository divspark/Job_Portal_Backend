import { Router } from 'express';
import TrainingApplicationManagementController from '../../Controller/Admin/TrainingApplicationManagement';
import { adminMiddleware, activeAdminMiddleware, featurePermissionMiddleware } from '../../Lib/Utils/AdminMiddleware';

const TrainingApplicationManagementRouter: Router = Router();

// All routes require admin authentication and application-management feature permission
TrainingApplicationManagementRouter.use(adminMiddleware);
TrainingApplicationManagementRouter.use(activeAdminMiddleware);
TrainingApplicationManagementRouter.use(featurePermissionMiddleware('application-management'));

// Get all training applications with filters and pagination
TrainingApplicationManagementRouter.get('/applications', TrainingApplicationManagementController.getAllTrainingApplications);

// Get training applications by specific training
TrainingApplicationManagementRouter.get('/applications/training/:trainingId', TrainingApplicationManagementController.getApplicationsByTraining);

// Get training application statistics
TrainingApplicationManagementRouter.get('/applications/stats', TrainingApplicationManagementController.getTrainingApplicationStats);

// Update single training application status
TrainingApplicationManagementRouter.put('/applications/:applicationId/status', TrainingApplicationManagementController.updateTrainingApplicationStatus);

// Bulk update training application statuses
TrainingApplicationManagementRouter.put('/applications/bulk/status', TrainingApplicationManagementController.bulkUpdateTrainingApplicationStatus);

export default TrainingApplicationManagementRouter;


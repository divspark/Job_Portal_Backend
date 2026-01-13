import { Router } from 'express';
import TrainingListManagementController from '../../Controller/Admin/TrainingListManagement';
import TrainingEditController from '../../Controller/Admin/TrainingEditController';
import { adminMiddleware, activeAdminMiddleware, featurePermissionMiddleware } from '../../Lib/Utils/AdminMiddleware';

const TrainingListManagementRouter: Router = Router();

// All routes require admin authentication and training-management feature permission
TrainingListManagementRouter.use(adminMiddleware);
TrainingListManagementRouter.use(activeAdminMiddleware);
TrainingListManagementRouter.use(featurePermissionMiddleware('training-management'));

// Get all trainings with filters and pagination
TrainingListManagementRouter.get('/list', TrainingListManagementController.getAllTrainings);

// Get training statistics (must be before /:id to avoid conflict)
TrainingListManagementRouter.get('/stats/overview', TrainingListManagementController.getTrainingStatistics);

// Get trainings by corporate (must be before /:id to avoid conflict)
TrainingListManagementRouter.get('/corporate/:corporateId', TrainingListManagementController.getTrainingsByCorporate);

// Update training status (must be before /:id route for specificity)
TrainingListManagementRouter.patch('/:id/status', TrainingEditController.updateTrainingStatus);

// Edit training (admin can edit any training)
TrainingListManagementRouter.put('/:id', TrainingEditController.updateTraining);

// Get training details by ID (should be last among /:id routes)
TrainingListManagementRouter.get('/:id', TrainingListManagementController.getTrainingDetails);

export default TrainingListManagementRouter;

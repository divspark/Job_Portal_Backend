import { Router } from 'express';
import TrainerManagementController from '../../Controller/Admin/TrainerManagement';
import { adminMiddleware, featurePermissionMiddleware, activeAdminMiddleware } from '../../Lib/Utils/AdminMiddleware';

const TrainerManagementRouter: Router = Router();

// Apply middleware for all routes
TrainerManagementRouter.use(adminMiddleware);
TrainerManagementRouter.use(activeAdminMiddleware);
TrainerManagementRouter.use(featurePermissionMiddleware('trainer-management'));

// Trainer Management Routes
TrainerManagementRouter.get('/list', TrainerManagementController.getAllTrainers);
TrainerManagementRouter.get('/stats', TrainerManagementController.getTrainerStats);
TrainerManagementRouter.get('/:id', TrainerManagementController.getTrainerById);

export default TrainerManagementRouter;

import { Router } from 'express';
// TODO: Fix TrainingApplicationController compilation issues
// import TrainingApplicationController from '../../Controller/Trainer/TrainingApplicationController';
import { middleware } from '../../Lib/Utils/Middleware';

const TrainingApplicationRouter: Router = Router();

// All routes require authentication
TrainingApplicationRouter.use(middleware);

// TODO: Add Training Application Routes when controller issues are fixed
// TrainingApplicationRouter.post('/apply', TrainingApplicationController.applyForTraining);
// TrainingApplicationRouter.get('/my-applications', TrainingApplicationController.getMyTrainingApplications);
// TrainingApplicationRouter.get('/stats', TrainingApplicationController.getTrainingApplicationStats);
// TrainingApplicationRouter.put('/withdraw/:applicationId', TrainingApplicationController.withdrawTrainingApplication);
// TrainingApplicationRouter.get('/available-trainings', TrainingApplicationController.getAvailableTrainings);

export default TrainingApplicationRouter;



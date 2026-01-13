import { Router } from 'express';
import TrainingApplicationController from '../../Controller/Application/TrainingApplicationController';
import { middleware } from '../../Lib/Utils/Middleware';

const TrainingApplicationRouter: Router = Router();

// Apply for training (Trainer only)
TrainingApplicationRouter.post('/apply', 
    middleware,
    TrainingApplicationController.applyForTraining
);

// Get my training applications (Trainer only)
TrainingApplicationRouter.get('/my-applications', 
    middleware,
    TrainingApplicationController.getMyTrainingApplications
);

export default TrainingApplicationRouter;

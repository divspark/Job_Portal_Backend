import { Router } from 'express';
import TrainerTrainingController from '../../Controller/Trainer/TrainingController';

const TrainerTrainingRouter: Router = Router();

// Get all active trainings (for trainers to browse)
TrainerTrainingRouter.get('/', TrainerTrainingController.getTrainings);

// Get training details by ID
TrainerTrainingRouter.get('/:id', TrainerTrainingController.getTrainingById);

export default TrainerTrainingRouter;


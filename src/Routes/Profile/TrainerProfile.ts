import { Router } from 'express';
import TrainerProfileController from '../../Controller/Trainer/TrainerProfileController';

const TrainerProfileRouter: Router = Router();

// Note: Middleware is applied at the main routes level

// Get trainer profile
TrainerProfileRouter.get('/profile', TrainerProfileController.getProfile);

// Update trainer profile (comprehensive - includes password update if provided)
TrainerProfileRouter.put('/profile', TrainerProfileController.updateProfile);

export default TrainerProfileRouter;

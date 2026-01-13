import { Router } from 'express';
import TrainerAuthController from '../Controller/Auth/Trainer';
import { middleware } from '../Lib/Utils/Middleware';
import TrainerTrainingRouter from './Trainer/Training';

const TrainerRouter: Router = Router();

// Public routes - now handled in main routes for multi-stage signup
// TrainerRouter.post('/signup', TrainerAuthController.signupStage1);
// TrainerRouter.post('/login', TrainerAuthController.login);

// Protected routes (require authentication)
TrainerRouter.use(middleware);

// Training routes (browse and view trainings)
TrainerRouter.use('/trainings', TrainerTrainingRouter);

// TODO: Add profile management routes
// TrainerRouter.get('/profile', TrainerProfileController.getProfile);
// TrainerRouter.put('/profile', TrainerProfileController.updateProfile);
// TrainerRouter.get('/dashboard', TrainerDashboardController.getDashboard);

export default TrainerRouter;

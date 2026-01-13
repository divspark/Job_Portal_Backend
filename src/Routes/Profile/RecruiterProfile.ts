import { Router } from 'express';
import RecruiterProfileController from '../../Controller/Recruiter/RecruiterProfileController';

const RecruiterProfileRouter: Router = Router();

// Note: Middleware is applied at the main routes level
// Routes are mounted at /api/v1/recruiter/profile
// So '/profile' here becomes /api/v1/recruiter/profile/profile

// Get recruiter profile
RecruiterProfileRouter.get('/profile', RecruiterProfileController.getProfile);

// Update recruiter profile (comprehensive - includes password update if provided)
RecruiterProfileRouter.put('/profile', RecruiterProfileController.updateProfile);

export default RecruiterProfileRouter;

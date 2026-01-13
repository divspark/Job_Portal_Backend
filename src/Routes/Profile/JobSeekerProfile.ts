import { Router } from 'express';
import JobSeekerProfileController from '../../Controller/JobSeeker/JobSeekerProfileController';

const JobSeekerProfileRouter: Router = Router();

// Note: Middleware is applied at the main routes level

// Get jobseeker profile
JobSeekerProfileRouter.get('/profile', JobSeekerProfileController.getProfile);

// Update jobseeker profile (comprehensive - includes password update if provided)
JobSeekerProfileRouter.put('/profile', JobSeekerProfileController.updateProfile);

export default JobSeekerProfileRouter;

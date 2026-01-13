import { Router } from 'express';
// TODO: Create JobApplicationController
// import JobApplicationController from '../../Controller/JobSeeker/JobApplicationController';
import { middleware } from '../../Lib/Utils/Middleware';

const JobApplicationRouter: Router = Router();

// All routes require authentication
JobApplicationRouter.use(middleware);

// TODO: Add Job Application Routes when controller is implemented
// JobApplicationRouter.post('/apply', JobApplicationController.applyForJob);
// JobApplicationRouter.get('/my-applications', JobApplicationController.getMyApplications);
// JobApplicationRouter.get('/stats', JobApplicationController.getApplicationStats);
// JobApplicationRouter.put('/withdraw/:applicationId', JobApplicationController.withdrawApplication);

export default JobApplicationRouter;



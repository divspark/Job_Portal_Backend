import { Router } from 'express';
import RecruiterProfileRouter from './Profile';
import JobSeekerController from '../../Controller/JobSeeker';
import SectorSpecializationController from '../../Controller/SuperAdmin/SectorSpecialization';
import JobController from '../../Controller/Recruiter/JobController';
import TrainingController from '../../Controller/Recruiter/TrainingController';
import RecruiterDashboardController from '../../Controller/Recruiter/DashboardController';

const RecruiterRouter: Router = Router();

RecruiterRouter.use('/profile', RecruiterProfileRouter);

RecruiterRouter.post('/jobseeker', JobSeekerController.CreateJobSeekerProfile);
RecruiterRouter.get('/jobseeker', JobSeekerController.getAllJobSeekers);
RecruiterRouter.get('/jobseeker/my-candidates', JobSeekerController.getRecruiterJobSeekers);
RecruiterRouter.get('/jobseeker/:id', JobSeekerController.getJobSeekerProfile);
RecruiterRouter.put('/jobseeker/:id', JobSeekerController.updateJobSeekerProfile);

RecruiterRouter.get('/dashboard', RecruiterDashboardController.getDashboardOverview);

RecruiterRouter.get('/sector-specialization', SectorSpecializationController.getAll);

RecruiterRouter.get('/job', JobController.GetJobs);
RecruiterRouter.get('/job/:id', JobController.GetJob);

RecruiterRouter.get('/training', TrainingController.GetActiveTrainings);
RecruiterRouter.get('/training/:id', TrainingController.GetPublicTraining);

export default RecruiterRouter;

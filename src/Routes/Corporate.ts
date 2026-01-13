import e, { Router } from 'express';
import { GetCorporateProfile } from '../Controller/Corporate/CorporateProfile';
import { CreateJob, GetJob, GetJobsByCompany, UpdateJob } from '../Controller/Corporate/JobController';
import { 
    CreateTraining, 
    UpdateTraining, 
    GetMyTrainings, 
    GetTraining
} from '../Controller/Corporate/TrainingController';
import { 
    getJobSeekerDetails, 
    getTrainerDetails 
} from '../Controller/Corporate/CandidateController';
import CorporateDashboardController from '../Controller/Corporate/DashboardController';

const CorporateRoute: Router = Router();

// profile
CorporateRoute.get('/profile', GetCorporateProfile);

// dashboard
CorporateRoute.get('/dashboard', CorporateDashboardController.getDashboardOverview);

// job
CorporateRoute.post('/job', CreateJob);
CorporateRoute.get('/job', GetJobsByCompany);
CorporateRoute.get('/job/:id', GetJob);
CorporateRoute.put('/job/:id', UpdateJob);

// training
CorporateRoute.post('/training', CreateTraining);
CorporateRoute.get('/training', GetMyTrainings);
CorporateRoute.get('/training/:id', GetTraining);
CorporateRoute.put('/training/:id', UpdateTraining);

// candidates (job seekers & trainers)
CorporateRoute.get('/jobseeker/:id', getJobSeekerDetails);
CorporateRoute.get('/trainer/:id', getTrainerDetails);

export default CorporateRoute;

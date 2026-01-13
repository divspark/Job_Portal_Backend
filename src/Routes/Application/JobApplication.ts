import { Router } from 'express';
import JobApplicationController from '../../Controller/Application/JobApplicationController';
import { middleware } from '../../Lib/Utils/Middleware';

const JobApplicationRouter: Router = Router();

// Apply for job (JobSeeker only)
JobApplicationRouter.post('/apply', 
    middleware,
    JobApplicationController.applyForJob
);

// Recruiter apply for job on behalf of jobseeker
JobApplicationRouter.post('/recruiter/apply', 
    middleware,
    JobApplicationController.recruiterApplyForJob
);

// Recruiter bulk apply for job (multiple candidates)
JobApplicationRouter.post('/recruiter/bulk-apply', 
    middleware,
    JobApplicationController.recruiterBulkApplyForJob
);

// Get my applications (JobSeeker only)
JobApplicationRouter.get('/my-applications', 
    middleware,
    JobApplicationController.getMyApplications
);

// Get recruiter applications (Recruiter only)
JobApplicationRouter.get('/recruiter/applications', 
    middleware,
    JobApplicationController.getRecruiterApplications
);

export default JobApplicationRouter;

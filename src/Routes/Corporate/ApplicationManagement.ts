import { Router } from 'express';
import ApplicationManagementController from '../../Controller/Admin/ApplicationManagementController'; // Reuse admin controller for now
import CorporateApplicationController from '../../Controller/Corporate/CorporateApplicationController';
import { middleware } from '../../Lib/Utils/Middleware';

const CorporateApplicationManagementRouter: Router = Router();

// All routes require corporate authentication
CorporateApplicationManagementRouter.use(middleware);

// Get ALL job applications across all corporate's jobs
CorporateApplicationManagementRouter.get('/jobs', CorporateApplicationController.getAllJobApplications);

// Get ALL training applications across all corporate's trainings
CorporateApplicationManagementRouter.get('/trainings', CorporateApplicationController.getAllTrainingApplications);

// Get applications for a specific job
CorporateApplicationManagementRouter.get('/jobs/:jobId', ApplicationManagementController.getApplicationsByJob);

// Get applications for corporate's trainings
CorporateApplicationManagementRouter.get('/trainings/:trainingId', ApplicationManagementController.getApplicationsByTraining);

// Update application status (corporate review)
CorporateApplicationManagementRouter.patch('/:applicationId/status', ApplicationManagementController.updateApplicationStatus);

// Bulk update application status
CorporateApplicationManagementRouter.patch('/bulk-status', ApplicationManagementController.bulkUpdateApplicationStatus);

// Get application statistics for corporate
CorporateApplicationManagementRouter.get('/stats', ApplicationManagementController.getApplicationStats);

// Get application dashboard for corporate
CorporateApplicationManagementRouter.get('/dashboard', ApplicationManagementController.getApplicationDashboard);

export default CorporateApplicationManagementRouter;

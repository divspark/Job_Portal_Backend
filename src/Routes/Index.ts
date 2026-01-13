import { Router } from 'express';
import UserAuthController from '../Controller/Auth/User';
import { middleware } from '../Lib/Utils/Middleware';
import { superAdminMiddleware } from '../Lib/Utils/SuperAdminMiddleware';
import UserRouter from './User';
import SuperAdminRouter from './SuperAdmin/Index';
import RecruiterRouter from './Recruiter/Index';
import TrainerRouter from './Trainer';
import RecruiterRegistrationController from '../Controller/Auth/Recruiter';
import RecruiterMultiStageAuthController from '../Controller/Auth/RecruiterMultiStage';
import TrainerAuthController from '../Controller/Auth/Trainer';
import JobSeekerAuthController from '../Controller/Auth/JobSeeker';
import RefereeAuthController from '../Controller/Auth/Referee';
import AdminAuthController from '../Controller/Auth/Admin';
import AdminManagementRouter from './Admin/AdminManagement';
import AdminDashboardRouter from './Admin/Dashboard';
import JobSeekerManagementRouter from './Admin/JobSeekerManagement';
import TrainerManagementRouter from './Admin/TrainerManagement';
import JobListManagementRouter from './Admin/JobListManagement';
import TrainingListManagementRouter from './Admin/TrainingListManagement';
import CorporateListManagementRouter from './Admin/CorporateListManagement';
import RecruiterListManagementRouter from './Admin/RecruiterListManagement';
import DropdownManagementRouter from './Admin/DropdownManagement';
import DropdownPublicRouter from './Public/DropdownPublic';
import NotificationManagementRouter from './Notification/NotificationManagement';
import ApprovalManagementRouter from './Approval/ApprovalManagement';
import PublicApprovalRouter from './Approval/PublicApproval';
import JobApplicationRouter from './Application/JobApplication';
import TrainingApplicationRouter from './Application/TrainingApplication';
import AdminApplicationManagementRouter from './Admin/ApplicationManagement';
import JobApplicationManagementRouter from './Admin/JobApplicationManagement';
import TrainingApplicationManagementRouter from './Admin/TrainingApplicationManagement';
import AdminUserProfileManagementRouter from './Admin/AdminUserProfileManagement';
import CorporateApplicationManagementRouter from './Corporate/ApplicationManagement';
import CorporateProfileRouter from './Profile/CorporateProfile';
import JobSeekerProfileRouter from './Profile/JobSeekerProfile';
import RecruiterProfileRouter from './Profile/RecruiterProfile';
import TrainerProfileRouter from './Profile/TrainerProfile';
import DebugRouter from './Debug';
import CorporateAuthController from '../Controller/Auth/Corporate';
import CorporateMultiStageAuthController from '../Controller/Auth/CorporateMultiStage';
import CorporateRoute from './Corporate';
import { uploadSingleFile } from '../Controller/Common/UploadController';
import { upload } from '../Lib/Utils/S3UploadService';
import { GetActiveTrainings, GetPublicTraining, GetTrainingStats } from '../Controller/Recruiter/TrainingController';
import EmailVerificationController from '../Controller/Auth/EmailVerification';

const Route: Router = Router();

// Public routes
Route.post('/user/login', UserAuthController.login);
Route.post('/user/register', UserAuthController.register);
Route.post('/auth/email/send-otp', EmailVerificationController.sendEmailOtp);
Route.post('/auth/email/verify-otp', EmailVerificationController.verifyEmailOtp);

// Legacy single-stage recruiter routes (for backward compatibility)
Route.post('/recruiter/register', RecruiterRegistrationController.register);
Route.post('/recruiter/login', RecruiterRegistrationController.login);

// Multi-stage Recruiter signup routes
Route.post('/recruiter/signup/stage1', RecruiterMultiStageAuthController.signupStage1);

Route.post('/recruiter/multistage/login', RecruiterMultiStageAuthController.login);

// Trainer multi-stage signup routes
Route.post('/trainer/signup/stage1', TrainerAuthController.signupStage1);
Route.post('/trainer/login', TrainerAuthController.login);

// Job Seeker multi-stage signup routes
Route.post('/jobseeker/signup/stage1', JobSeekerAuthController.signupStage1);
Route.post('/jobseeker/login', JobSeekerAuthController.login);

// Referee multi-stage signup routes
Route.post('/referee/signup/stage1', RefereeAuthController.signupStage1);
Route.post('/referee/login', RefereeAuthController.login);

// Admin and Super Admin login routes (Legacy - for backward compatibility)
Route.post('/admin/login', AdminAuthController.adminLogin);
Route.post('/super-admin/login', AdminAuthController.superAdminLogin);

// New Admin Management routes (Unified login and management)
Route.use('/admin-management', AdminManagementRouter);

// Admin Management APIs (require admin authentication and feature permissions)
Route.use('/admin/dashboard', AdminDashboardRouter);
Route.use('/admin/jobseekers', JobSeekerManagementRouter);
Route.use('/admin/trainers', TrainerManagementRouter);
Route.use('/admin/jobs', JobListManagementRouter);
Route.use('/admin/trainings', TrainingListManagementRouter);
Route.use('/admin/corporates', CorporateListManagementRouter);
Route.use('/admin/recruiters', RecruiterListManagementRouter);
Route.use('/admin/dropdowns', DropdownManagementRouter);

// Public approval submission route (accessible to everyone)
Route.use('/approvals', PublicApprovalRouter);

// Public dropdown values route (accessible to everyone)
Route.use('/dropdowns', DropdownPublicRouter);

// Notification routes (require authentication for all user types)
Route.use('/notifications', middleware, NotificationManagementRouter);

// Admin Approval Management routes (require admin authentication and approval-management feature)
Route.use('/admin/approvals', ApprovalManagementRouter);

// Application routes (require authentication)
Route.use('/applications/jobs', JobApplicationRouter);
Route.use('/applications/trainings', TrainingApplicationRouter);

// Admin Application Management routes (require admin authentication and application-management feature)
Route.use('/admin/applications', AdminApplicationManagementRouter);

// Admin Job Application Management routes (require admin authentication)
Route.use('/admin/job-applications', JobApplicationManagementRouter);

// Admin Training Application Management routes (require admin authentication)
Route.use('/admin/training-applications', TrainingApplicationManagementRouter);

// Corporate Application Management routes (require corporate authentication)
Route.use('/corporate/applications', CorporateApplicationManagementRouter);

// Corporate routes
Route.post('/corporate/login', CorporateAuthController.login);
Route.post('/corporate/register', CorporateAuthController.register);

// Corporate multi-stage signup routes
Route.post('/corporate/signup/stage1', CorporateMultiStageAuthController.signupStage1);
Route.post('/corporate/test', CorporateMultiStageAuthController.test);

// Debug routes (for testing)
Route.use('/', DebugRouter);

// Public training routes
Route.get('/trainings', GetActiveTrainings);
Route.get('/trainings/stats', GetTrainingStats);
Route.get('/trainings/:id', GetPublicTraining);

Route.post('/:role/upload/:folder', upload.single('file'), uploadSingleFile);
// Super Admin routes (requires super admin authentication)
Route.use('/super-admin', SuperAdminRouter);

// Protected routes
Route.use(middleware);

// Profile Management routes (require authentication) - MOVED AFTER MIDDLEWARE
Route.use('/corporate/profile', CorporateProfileRouter);
Route.use('/jobseeker/profile', JobSeekerProfileRouter);
Route.use('/recruiter/profile', RecruiterProfileRouter);
Route.use('/trainer/profile', TrainerProfileRouter);

// Admin User Profile Management routes (admin can view/update any user's profile)
Route.use('/admin/user-profile', AdminUserProfileManagementRouter);

// Multi-stage signup protected routes (stages 2-5 for trainer, stages 2-5 for jobseeker, stages 2-3 for referee, stages 2-4 for recruiter, stage 2 for corporate)
Route.post('/trainer/signup/stage2', TrainerAuthController.signupStage2);
Route.post('/trainer/signup/stage3', TrainerAuthController.signupStage3);
Route.post('/trainer/signup/stage4', TrainerAuthController.signupStage4);
Route.post('/trainer/signup/stage5', TrainerAuthController.signupStage5);
Route.post('/corporate/signup/stage2', CorporateMultiStageAuthController.signupStage2);
Route.get('/trainer/progress', TrainerAuthController.getProgress);

Route.post('/recruiter/signup/stage2', RecruiterMultiStageAuthController.signupStage2);
Route.post('/recruiter/signup/stage3', RecruiterMultiStageAuthController.signupStage3);
Route.post('/recruiter/signup/stage4', RecruiterMultiStageAuthController.signupStage4);

Route.post('/jobseeker/signup/stage2', JobSeekerAuthController.signupStage2);
Route.post('/jobseeker/signup/stage3', JobSeekerAuthController.signupStage3);
Route.post('/jobseeker/signup/stage4', JobSeekerAuthController.signupStage4);
Route.post('/jobseeker/signup/stage5', JobSeekerAuthController.signupStage5);
Route.get('/jobseeker/progress', JobSeekerAuthController.getProgress);

Route.post('/referee/signup/stage2', RefereeAuthController.signupStage2);
Route.post('/referee/signup/stage3', RefereeAuthController.signupStage3);
Route.get('/referee/progress', RefereeAuthController.getProgress);

Route.get('/recruiter/multistage/progress', RecruiterMultiStageAuthController.getProgress);

Route.get('/corporate/multistage/progress', CorporateMultiStageAuthController.getProgress);

// Admin profile route
Route.get('/admin/profile', AdminAuthController.getProfile);

Route.use('/corporate', CorporateRoute);
// Recruiter routes (except login which is public)
Route.use('/recruiter', RecruiterRouter);
// Trainer routes (except login/signup which are public)
Route.use('/trainer', TrainerRouter);

// User routes
Route.use('/user', UserRouter);



export default Route;

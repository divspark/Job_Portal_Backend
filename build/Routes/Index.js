"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const User_1 = __importDefault(require("../Controller/Auth/User"));
const Middleware_1 = require("../Lib/Utils/Middleware");
const User_2 = __importDefault(require("./User"));
const Index_1 = __importDefault(require("./SuperAdmin/Index"));
const Index_2 = __importDefault(require("./Recruiter/Index"));
const Trainer_1 = __importDefault(require("./Trainer"));
const Recruiter_1 = __importDefault(require("../Controller/Auth/Recruiter"));
const RecruiterMultiStage_1 = __importDefault(require("../Controller/Auth/RecruiterMultiStage"));
const Trainer_2 = __importDefault(require("../Controller/Auth/Trainer"));
const JobSeeker_1 = __importDefault(require("../Controller/Auth/JobSeeker"));
const Referee_1 = __importDefault(require("../Controller/Auth/Referee"));
const Admin_1 = __importDefault(require("../Controller/Auth/Admin"));
const AdminManagement_1 = __importDefault(require("./Admin/AdminManagement"));
const Dashboard_1 = __importDefault(require("./Admin/Dashboard"));
const JobSeekerManagement_1 = __importDefault(require("./Admin/JobSeekerManagement"));
const TrainerManagement_1 = __importDefault(require("./Admin/TrainerManagement"));
const JobListManagement_1 = __importDefault(require("./Admin/JobListManagement"));
const TrainingListManagement_1 = __importDefault(require("./Admin/TrainingListManagement"));
const CorporateListManagement_1 = __importDefault(require("./Admin/CorporateListManagement"));
const RecruiterListManagement_1 = __importDefault(require("./Admin/RecruiterListManagement"));
const DropdownManagement_1 = __importDefault(require("./Admin/DropdownManagement"));
const DropdownPublic_1 = __importDefault(require("./Public/DropdownPublic"));
const NotificationManagement_1 = __importDefault(require("./Notification/NotificationManagement"));
const ApprovalManagement_1 = __importDefault(require("./Approval/ApprovalManagement"));
const PublicApproval_1 = __importDefault(require("./Approval/PublicApproval"));
const JobApplication_1 = __importDefault(require("./Application/JobApplication"));
const TrainingApplication_1 = __importDefault(require("./Application/TrainingApplication"));
const ApplicationManagement_1 = __importDefault(require("./Admin/ApplicationManagement"));
const JobApplicationManagement_1 = __importDefault(require("./Admin/JobApplicationManagement"));
const TrainingApplicationManagement_1 = __importDefault(require("./Admin/TrainingApplicationManagement"));
const AdminUserProfileManagement_1 = __importDefault(require("./Admin/AdminUserProfileManagement"));
const ApplicationManagement_2 = __importDefault(require("./Corporate/ApplicationManagement"));
const CorporateProfile_1 = __importDefault(require("./Profile/CorporateProfile"));
const JobSeekerProfile_1 = __importDefault(require("./Profile/JobSeekerProfile"));
const RecruiterProfile_1 = __importDefault(require("./Profile/RecruiterProfile"));
const TrainerProfile_1 = __importDefault(require("./Profile/TrainerProfile"));
const Debug_1 = __importDefault(require("./Debug"));
const Corporate_1 = __importDefault(require("../Controller/Auth/Corporate"));
const CorporateMultiStage_1 = __importDefault(require("../Controller/Auth/CorporateMultiStage"));
const Corporate_2 = __importDefault(require("./Corporate"));
const UploadController_1 = require("../Controller/Common/UploadController");
const S3UploadService_1 = require("../Lib/Utils/S3UploadService");
const TrainingController_1 = require("../Controller/Recruiter/TrainingController");
const EmailVerification_1 = __importDefault(require("../Controller/Auth/EmailVerification"));
const Route = (0, express_1.Router)();
// Public routes
Route.post('/user/login', User_1.default.login);
Route.post('/user/register', User_1.default.register);
Route.post('/auth/email/send-otp', EmailVerification_1.default.sendEmailOtp);
Route.post('/auth/email/verify-otp', EmailVerification_1.default.verifyEmailOtp);
// Legacy single-stage recruiter routes (for backward compatibility)
Route.post('/recruiter/register', Recruiter_1.default.register);
Route.post('/recruiter/login', Recruiter_1.default.login);
// Multi-stage Recruiter signup routes
Route.post('/recruiter/signup/stage1', RecruiterMultiStage_1.default.signupStage1);
Route.post('/recruiter/multistage/login', RecruiterMultiStage_1.default.login);
// Trainer multi-stage signup routes
Route.post('/trainer/signup/stage1', Trainer_2.default.signupStage1);
Route.post('/trainer/login', Trainer_2.default.login);
// Job Seeker multi-stage signup routes
Route.post('/jobseeker/signup/stage1', JobSeeker_1.default.signupStage1);
Route.post('/jobseeker/login', JobSeeker_1.default.login);
// Referee multi-stage signup routes
Route.post('/referee/signup/stage1', Referee_1.default.signupStage1);
Route.post('/referee/login', Referee_1.default.login);
// Admin and Super Admin login routes (Legacy - for backward compatibility)
Route.post('/admin/login', Admin_1.default.adminLogin);
Route.post('/super-admin/login', Admin_1.default.superAdminLogin);
// New Admin Management routes (Unified login and management)
Route.use('/admin-management', AdminManagement_1.default);
// Admin Management APIs (require admin authentication and feature permissions)
Route.use('/admin/dashboard', Dashboard_1.default);
Route.use('/admin/jobseekers', JobSeekerManagement_1.default);
Route.use('/admin/trainers', TrainerManagement_1.default);
Route.use('/admin/jobs', JobListManagement_1.default);
Route.use('/admin/trainings', TrainingListManagement_1.default);
Route.use('/admin/corporates', CorporateListManagement_1.default);
Route.use('/admin/recruiters', RecruiterListManagement_1.default);
Route.use('/admin/dropdowns', DropdownManagement_1.default);
// Public approval submission route (accessible to everyone)
Route.use('/approvals', PublicApproval_1.default);
// Public dropdown values route (accessible to everyone)
Route.use('/dropdowns', DropdownPublic_1.default);
// Notification routes (require authentication for all user types)
Route.use('/notifications', Middleware_1.middleware, NotificationManagement_1.default);
// Admin Approval Management routes (require admin authentication and approval-management feature)
Route.use('/admin/approvals', ApprovalManagement_1.default);
// Application routes (require authentication)
Route.use('/applications/jobs', JobApplication_1.default);
Route.use('/applications/trainings', TrainingApplication_1.default);
// Admin Application Management routes (require admin authentication and application-management feature)
Route.use('/admin/applications', ApplicationManagement_1.default);
// Admin Job Application Management routes (require admin authentication)
Route.use('/admin/job-applications', JobApplicationManagement_1.default);
// Admin Training Application Management routes (require admin authentication)
Route.use('/admin/training-applications', TrainingApplicationManagement_1.default);
// Corporate Application Management routes (require corporate authentication)
Route.use('/corporate/applications', ApplicationManagement_2.default);
// Corporate routes
Route.post('/corporate/login', Corporate_1.default.login);
Route.post('/corporate/register', Corporate_1.default.register);
// Corporate multi-stage signup routes
Route.post('/corporate/signup/stage1', CorporateMultiStage_1.default.signupStage1);
Route.post('/corporate/test', CorporateMultiStage_1.default.test);
// Debug routes (for testing)
Route.use('/', Debug_1.default);
// Public training routes
Route.get('/trainings', TrainingController_1.GetActiveTrainings);
Route.get('/trainings/stats', TrainingController_1.GetTrainingStats);
Route.get('/trainings/:id', TrainingController_1.GetPublicTraining);
Route.post('/:role/upload/:folder', S3UploadService_1.upload.single('file'), UploadController_1.uploadSingleFile);
// Super Admin routes (requires super admin authentication)
Route.use('/super-admin', Index_1.default);
// Protected routes
Route.use(Middleware_1.middleware);
// Profile Management routes (require authentication) - MOVED AFTER MIDDLEWARE
Route.use('/corporate/profile', CorporateProfile_1.default);
Route.use('/jobseeker/profile', JobSeekerProfile_1.default);
Route.use('/recruiter/profile', RecruiterProfile_1.default);
Route.use('/trainer/profile', TrainerProfile_1.default);
// Admin User Profile Management routes (admin can view/update any user's profile)
Route.use('/admin/user-profile', AdminUserProfileManagement_1.default);
// Multi-stage signup protected routes (stages 2-5 for trainer, stages 2-5 for jobseeker, stages 2-3 for referee, stages 2-4 for recruiter, stage 2 for corporate)
Route.post('/trainer/signup/stage2', Trainer_2.default.signupStage2);
Route.post('/trainer/signup/stage3', Trainer_2.default.signupStage3);
Route.post('/trainer/signup/stage4', Trainer_2.default.signupStage4);
Route.post('/trainer/signup/stage5', Trainer_2.default.signupStage5);
Route.post('/corporate/signup/stage2', CorporateMultiStage_1.default.signupStage2);
Route.get('/trainer/progress', Trainer_2.default.getProgress);
Route.post('/recruiter/signup/stage2', RecruiterMultiStage_1.default.signupStage2);
Route.post('/recruiter/signup/stage3', RecruiterMultiStage_1.default.signupStage3);
Route.post('/recruiter/signup/stage4', RecruiterMultiStage_1.default.signupStage4);
Route.post('/jobseeker/signup/stage2', JobSeeker_1.default.signupStage2);
Route.post('/jobseeker/signup/stage3', JobSeeker_1.default.signupStage3);
Route.post('/jobseeker/signup/stage4', JobSeeker_1.default.signupStage4);
Route.post('/jobseeker/signup/stage5', JobSeeker_1.default.signupStage5);
Route.get('/jobseeker/progress', JobSeeker_1.default.getProgress);
Route.post('/referee/signup/stage2', Referee_1.default.signupStage2);
Route.post('/referee/signup/stage3', Referee_1.default.signupStage3);
Route.get('/referee/progress', Referee_1.default.getProgress);
Route.get('/recruiter/multistage/progress', RecruiterMultiStage_1.default.getProgress);
Route.get('/corporate/multistage/progress', CorporateMultiStage_1.default.getProgress);
// Admin profile route
Route.get('/admin/profile', Admin_1.default.getProfile);
Route.use('/corporate', Corporate_2.default);
// Recruiter routes (except login which is public)
Route.use('/recruiter', Index_2.default);
// Trainer routes (except login/signup which are public)
Route.use('/trainer', Trainer_1.default);
// User routes
Route.use('/user', User_2.default);
exports.default = Route;

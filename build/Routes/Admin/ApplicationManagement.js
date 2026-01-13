"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const ApplicationManagementController_1 = __importDefault(require("../../Controller/Admin/ApplicationManagementController"));
const AdminMiddleware_1 = require("../../Lib/Utils/AdminMiddleware");
const AdminMiddleware_2 = require("../../Lib/Utils/AdminMiddleware");
const AdminMiddleware_3 = require("../../Lib/Utils/AdminMiddleware");
const ApplicationManagementRouter = (0, express_1.Router)();
// All routes require admin authentication and active status
ApplicationManagementRouter.use(AdminMiddleware_1.adminMiddleware);
ApplicationManagementRouter.use(AdminMiddleware_2.activeAdminMiddleware);
// Routes that require application-management feature permission
ApplicationManagementRouter.use((0, AdminMiddleware_3.featurePermissionMiddleware)('application-management'));
// Get all job applications
ApplicationManagementRouter.get('/jobs', ApplicationManagementController_1.default.getAllJobApplications);
// Get all training applications
ApplicationManagementRouter.get('/trainings', ApplicationManagementController_1.default.getAllTrainingApplications);
// Get applications by job ID
ApplicationManagementRouter.get('/jobs/:jobId', ApplicationManagementController_1.default.getApplicationsByJob);
// Get applications by training ID
ApplicationManagementRouter.get('/trainings/:trainingId', ApplicationManagementController_1.default.getApplicationsByTraining);
// Update application status
ApplicationManagementRouter.patch('/:applicationId/status', ApplicationManagementController_1.default.updateApplicationStatus);
// Bulk update application status
ApplicationManagementRouter.patch('/bulk-status', ApplicationManagementController_1.default.bulkUpdateApplicationStatus);
// Get application statistics
ApplicationManagementRouter.get('/stats', ApplicationManagementController_1.default.getApplicationStats);
// Get application dashboard
ApplicationManagementRouter.get('/dashboard', ApplicationManagementController_1.default.getApplicationDashboard);
// Debug endpoint to check corporate review data
ApplicationManagementRouter.get('/debug/corporate-review', ApplicationManagementController_1.default.checkCorporateReviewData);
exports.default = ApplicationManagementRouter;

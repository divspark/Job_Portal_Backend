"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const ApplicationManagementController_1 = __importDefault(require("../../Controller/Admin/ApplicationManagementController")); // Reuse admin controller for now
const CorporateApplicationController_1 = __importDefault(require("../../Controller/Corporate/CorporateApplicationController"));
const Middleware_1 = require("../../Lib/Utils/Middleware");
const CorporateApplicationManagementRouter = (0, express_1.Router)();
// All routes require corporate authentication
CorporateApplicationManagementRouter.use(Middleware_1.middleware);
// Get ALL job applications across all corporate's jobs
CorporateApplicationManagementRouter.get('/jobs', CorporateApplicationController_1.default.getAllJobApplications);
// Get ALL training applications across all corporate's trainings
CorporateApplicationManagementRouter.get('/trainings', CorporateApplicationController_1.default.getAllTrainingApplications);
// Get applications for a specific job
CorporateApplicationManagementRouter.get('/jobs/:jobId', ApplicationManagementController_1.default.getApplicationsByJob);
// Get applications for corporate's trainings
CorporateApplicationManagementRouter.get('/trainings/:trainingId', ApplicationManagementController_1.default.getApplicationsByTraining);
// Update application status (corporate review)
CorporateApplicationManagementRouter.patch('/:applicationId/status', ApplicationManagementController_1.default.updateApplicationStatus);
// Bulk update application status
CorporateApplicationManagementRouter.patch('/bulk-status', ApplicationManagementController_1.default.bulkUpdateApplicationStatus);
// Get application statistics for corporate
CorporateApplicationManagementRouter.get('/stats', ApplicationManagementController_1.default.getApplicationStats);
// Get application dashboard for corporate
CorporateApplicationManagementRouter.get('/dashboard', ApplicationManagementController_1.default.getApplicationDashboard);
exports.default = CorporateApplicationManagementRouter;

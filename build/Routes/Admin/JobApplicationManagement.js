"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const JobApplicationManagement_1 = __importDefault(require("../../Controller/Admin/JobApplicationManagement"));
const AdminMiddleware_1 = require("../../Lib/Utils/AdminMiddleware");
const JobApplicationManagementRouter = (0, express_1.Router)();
// All routes require admin authentication and application-management feature permission
JobApplicationManagementRouter.use(AdminMiddleware_1.adminMiddleware);
JobApplicationManagementRouter.use(AdminMiddleware_1.activeAdminMiddleware);
JobApplicationManagementRouter.use((0, AdminMiddleware_1.featurePermissionMiddleware)('application-management'));
// Get all job applications with filters and pagination
JobApplicationManagementRouter.get('/applications', JobApplicationManagement_1.default.getAllJobApplications);
// Get job applications by specific job
JobApplicationManagementRouter.get('/applications/job/:jobId', JobApplicationManagement_1.default.getApplicationsByJob);
// Get job application statistics
JobApplicationManagementRouter.get('/applications/stats', JobApplicationManagement_1.default.getJobApplicationStats);
// Update single job application status (Accept/Reject/Hold)
JobApplicationManagementRouter.put('/applications/:applicationId/status', JobApplicationManagement_1.default.updateJobApplicationStatus);
// Bulk update job application statuses
JobApplicationManagementRouter.put('/applications/bulk/status', JobApplicationManagement_1.default.bulkUpdateJobApplicationStatus);
exports.default = JobApplicationManagementRouter;

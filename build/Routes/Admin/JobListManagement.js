"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const JobListManagement_1 = __importDefault(require("../../Controller/Admin/JobListManagement"));
const JobEditController_1 = __importDefault(require("../../Controller/Admin/JobEditController"));
const AdminMiddleware_1 = require("../../Lib/Utils/AdminMiddleware");
const JobListManagementRouter = (0, express_1.Router)();
// All routes require admin authentication and job-management feature permission
JobListManagementRouter.use(AdminMiddleware_1.adminMiddleware);
JobListManagementRouter.use(AdminMiddleware_1.activeAdminMiddleware);
JobListManagementRouter.use((0, AdminMiddleware_1.featurePermissionMiddleware)('job-management'));
// Get all jobs with filters and pagination
JobListManagementRouter.get('/list', JobListManagement_1.default.getAllJobs);
// Get job statistics (must be before /:id to avoid conflict)
JobListManagementRouter.get('/stats/overview', JobListManagement_1.default.getJobStatistics);
// Get jobs by corporate (must be before /:id to avoid conflict)
JobListManagementRouter.get('/corporate/:corporateId', JobListManagement_1.default.getJobsByCorporate);
// Update job status (must be before /:id route for specificity)
JobListManagementRouter.patch('/:id/status', JobEditController_1.default.updateJobStatus);
// Edit job (admin can edit any job)
JobListManagementRouter.put('/:id', JobEditController_1.default.updateJob);
// Get job details by ID (should be last among /:id routes)
JobListManagementRouter.get('/:id', JobListManagement_1.default.getJobDetails);
exports.default = JobListManagementRouter;

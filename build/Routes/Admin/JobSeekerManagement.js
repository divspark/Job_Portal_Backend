"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const JobSeekerManagement_1 = __importDefault(require("../../Controller/Admin/JobSeekerManagement"));
const AdminMiddleware_1 = require("../../Lib/Utils/AdminMiddleware");
const JobSeekerManagementRouter = (0, express_1.Router)();
// Apply middleware for all routes
JobSeekerManagementRouter.use(AdminMiddleware_1.adminMiddleware);
JobSeekerManagementRouter.use(AdminMiddleware_1.activeAdminMiddleware);
JobSeekerManagementRouter.use((0, AdminMiddleware_1.featurePermissionMiddleware)('jobseeker-management'));
// JobSeeker Management Routes
JobSeekerManagementRouter.get('/list', JobSeekerManagement_1.default.getAllJobSeekers);
JobSeekerManagementRouter.get('/stats', JobSeekerManagement_1.default.getJobSeekerStats);
JobSeekerManagementRouter.get('/:id', JobSeekerManagement_1.default.getJobSeekerById);
exports.default = JobSeekerManagementRouter;

"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const JobApplicationController_1 = __importDefault(require("../../Controller/Application/JobApplicationController"));
const Middleware_1 = require("../../Lib/Utils/Middleware");
const JobApplicationRouter = (0, express_1.Router)();
// Apply for job (JobSeeker only)
JobApplicationRouter.post('/apply', Middleware_1.middleware, JobApplicationController_1.default.applyForJob);
// Recruiter apply for job on behalf of jobseeker
JobApplicationRouter.post('/recruiter/apply', Middleware_1.middleware, JobApplicationController_1.default.recruiterApplyForJob);
// Recruiter bulk apply for job (multiple candidates)
JobApplicationRouter.post('/recruiter/bulk-apply', Middleware_1.middleware, JobApplicationController_1.default.recruiterBulkApplyForJob);
// Get my applications (JobSeeker only)
JobApplicationRouter.get('/my-applications', Middleware_1.middleware, JobApplicationController_1.default.getMyApplications);
// Get recruiter applications (Recruiter only)
JobApplicationRouter.get('/recruiter/applications', Middleware_1.middleware, JobApplicationController_1.default.getRecruiterApplications);
exports.default = JobApplicationRouter;

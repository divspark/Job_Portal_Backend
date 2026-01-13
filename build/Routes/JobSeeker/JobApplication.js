"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
// TODO: Create JobApplicationController
// import JobApplicationController from '../../Controller/JobSeeker/JobApplicationController';
const Middleware_1 = require("../../Lib/Utils/Middleware");
const JobApplicationRouter = (0, express_1.Router)();
// All routes require authentication
JobApplicationRouter.use(Middleware_1.middleware);
// TODO: Add Job Application Routes when controller is implemented
// JobApplicationRouter.post('/apply', JobApplicationController.applyForJob);
// JobApplicationRouter.get('/my-applications', JobApplicationController.getMyApplications);
// JobApplicationRouter.get('/stats', JobApplicationController.getApplicationStats);
// JobApplicationRouter.put('/withdraw/:applicationId', JobApplicationController.withdrawApplication);
exports.default = JobApplicationRouter;

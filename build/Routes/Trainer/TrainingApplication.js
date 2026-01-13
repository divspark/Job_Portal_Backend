"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
// TODO: Fix TrainingApplicationController compilation issues
// import TrainingApplicationController from '../../Controller/Trainer/TrainingApplicationController';
const Middleware_1 = require("../../Lib/Utils/Middleware");
const TrainingApplicationRouter = (0, express_1.Router)();
// All routes require authentication
TrainingApplicationRouter.use(Middleware_1.middleware);
// TODO: Add Training Application Routes when controller issues are fixed
// TrainingApplicationRouter.post('/apply', TrainingApplicationController.applyForTraining);
// TrainingApplicationRouter.get('/my-applications', TrainingApplicationController.getMyTrainingApplications);
// TrainingApplicationRouter.get('/stats', TrainingApplicationController.getTrainingApplicationStats);
// TrainingApplicationRouter.put('/withdraw/:applicationId', TrainingApplicationController.withdrawTrainingApplication);
// TrainingApplicationRouter.get('/available-trainings', TrainingApplicationController.getAvailableTrainings);
exports.default = TrainingApplicationRouter;

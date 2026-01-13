"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const TrainingApplicationController_1 = __importDefault(require("../../Controller/Application/TrainingApplicationController"));
const Middleware_1 = require("../../Lib/Utils/Middleware");
const TrainingApplicationRouter = (0, express_1.Router)();
// Apply for training (Trainer only)
TrainingApplicationRouter.post('/apply', Middleware_1.middleware, TrainingApplicationController_1.default.applyForTraining);
// Get my training applications (Trainer only)
TrainingApplicationRouter.get('/my-applications', Middleware_1.middleware, TrainingApplicationController_1.default.getMyTrainingApplications);
exports.default = TrainingApplicationRouter;

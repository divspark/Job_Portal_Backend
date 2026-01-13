"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const Middleware_1 = require("../Lib/Utils/Middleware");
const Training_1 = __importDefault(require("./Trainer/Training"));
const TrainerRouter = (0, express_1.Router)();
// Public routes - now handled in main routes for multi-stage signup
// TrainerRouter.post('/signup', TrainerAuthController.signupStage1);
// TrainerRouter.post('/login', TrainerAuthController.login);
// Protected routes (require authentication)
TrainerRouter.use(Middleware_1.middleware);
// Training routes (browse and view trainings)
TrainerRouter.use('/trainings', Training_1.default);
// TODO: Add profile management routes
// TrainerRouter.get('/profile', TrainerProfileController.getProfile);
// TrainerRouter.put('/profile', TrainerProfileController.updateProfile);
// TrainerRouter.get('/dashboard', TrainerDashboardController.getDashboard);
exports.default = TrainerRouter;

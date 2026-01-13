"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const TrainerProfileController_1 = __importDefault(require("../../Controller/Trainer/TrainerProfileController"));
const TrainerProfileRouter = (0, express_1.Router)();
// Note: Middleware is applied at the main routes level
// Get trainer profile
TrainerProfileRouter.get('/profile', TrainerProfileController_1.default.getProfile);
// Update trainer profile (comprehensive - includes password update if provided)
TrainerProfileRouter.put('/profile', TrainerProfileController_1.default.updateProfile);
exports.default = TrainerProfileRouter;

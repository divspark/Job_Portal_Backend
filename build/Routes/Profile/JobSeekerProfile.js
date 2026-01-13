"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const JobSeekerProfileController_1 = __importDefault(require("../../Controller/JobSeeker/JobSeekerProfileController"));
const JobSeekerProfileRouter = (0, express_1.Router)();
// Note: Middleware is applied at the main routes level
// Get jobseeker profile
JobSeekerProfileRouter.get('/profile', JobSeekerProfileController_1.default.getProfile);
// Update jobseeker profile (comprehensive - includes password update if provided)
JobSeekerProfileRouter.put('/profile', JobSeekerProfileController_1.default.updateProfile);
exports.default = JobSeekerProfileRouter;

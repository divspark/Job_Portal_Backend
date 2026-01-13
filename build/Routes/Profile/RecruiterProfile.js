"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const RecruiterProfileController_1 = __importDefault(require("../../Controller/Recruiter/RecruiterProfileController"));
const RecruiterProfileRouter = (0, express_1.Router)();
// Note: Middleware is applied at the main routes level
// Routes are mounted at /api/v1/recruiter/profile
// So '/profile' here becomes /api/v1/recruiter/profile/profile
// Get recruiter profile
RecruiterProfileRouter.get('/profile', RecruiterProfileController_1.default.getProfile);
// Update recruiter profile (comprehensive - includes password update if provided)
RecruiterProfileRouter.put('/profile', RecruiterProfileController_1.default.updateProfile);
exports.default = RecruiterProfileRouter;

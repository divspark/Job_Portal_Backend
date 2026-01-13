"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const CorporateProfileController_1 = __importDefault(require("../../Controller/Corporate/CorporateProfileController"));
const CorporateProfileRouter = (0, express_1.Router)();
// Note: Middleware is applied at the main routes level
// Get corporate profile
CorporateProfileRouter.get('/profile', CorporateProfileController_1.default.getProfile);
// Update corporate profile (comprehensive - includes password update if provided)
CorporateProfileRouter.put('/profile', CorporateProfileController_1.default.updateProfile);
exports.default = CorporateProfileRouter;

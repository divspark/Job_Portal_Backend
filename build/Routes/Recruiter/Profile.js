"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const Profile_1 = __importDefault(require("../../Controller/Recruiter/Profile"));
const RecruiterProfileRouter = (0, express_1.Router)();
RecruiterProfileRouter.get('/', Profile_1.default.getOwnProfile);
RecruiterProfileRouter.post('/add-professional-info', Profile_1.default.addProfessionalInfo);
RecruiterProfileRouter.post('/add-kyc-info', Profile_1.default.addKycInfo);
exports.default = RecruiterProfileRouter;

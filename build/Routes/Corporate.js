"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const CorporateProfile_1 = require("../Controller/Corporate/CorporateProfile");
const JobController_1 = require("../Controller/Corporate/JobController");
const TrainingController_1 = require("../Controller/Corporate/TrainingController");
const CandidateController_1 = require("../Controller/Corporate/CandidateController");
const DashboardController_1 = __importDefault(require("../Controller/Corporate/DashboardController"));
const CorporateRoute = (0, express_1.Router)();
// profile
CorporateRoute.get('/profile', CorporateProfile_1.GetCorporateProfile);
// dashboard
CorporateRoute.get('/dashboard', DashboardController_1.default.getDashboardOverview);
// job
CorporateRoute.post('/job', JobController_1.CreateJob);
CorporateRoute.get('/job', JobController_1.GetJobsByCompany);
CorporateRoute.get('/job/:id', JobController_1.GetJob);
CorporateRoute.put('/job/:id', JobController_1.UpdateJob);
// training
CorporateRoute.post('/training', TrainingController_1.CreateTraining);
CorporateRoute.get('/training', TrainingController_1.GetMyTrainings);
CorporateRoute.get('/training/:id', TrainingController_1.GetTraining);
CorporateRoute.put('/training/:id', TrainingController_1.UpdateTraining);
// candidates (job seekers & trainers)
CorporateRoute.get('/jobseeker/:id', CandidateController_1.getJobSeekerDetails);
CorporateRoute.get('/trainer/:id', CandidateController_1.getTrainerDetails);
exports.default = CorporateRoute;

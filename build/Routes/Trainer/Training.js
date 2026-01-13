"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const TrainingController_1 = __importDefault(require("../../Controller/Trainer/TrainingController"));
const TrainerTrainingRouter = (0, express_1.Router)();
// Get all active trainings (for trainers to browse)
TrainerTrainingRouter.get('/', TrainingController_1.default.getTrainings);
// Get training details by ID
TrainerTrainingRouter.get('/:id', TrainingController_1.default.getTrainingById);
exports.default = TrainerTrainingRouter;

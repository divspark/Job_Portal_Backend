"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const TrainerManagement_1 = __importDefault(require("../../Controller/Admin/TrainerManagement"));
const AdminMiddleware_1 = require("../../Lib/Utils/AdminMiddleware");
const TrainerManagementRouter = (0, express_1.Router)();
// Apply middleware for all routes
TrainerManagementRouter.use(AdminMiddleware_1.adminMiddleware);
TrainerManagementRouter.use(AdminMiddleware_1.activeAdminMiddleware);
TrainerManagementRouter.use((0, AdminMiddleware_1.featurePermissionMiddleware)('trainer-management'));
// Trainer Management Routes
TrainerManagementRouter.get('/list', TrainerManagement_1.default.getAllTrainers);
TrainerManagementRouter.get('/stats', TrainerManagement_1.default.getTrainerStats);
TrainerManagementRouter.get('/:id', TrainerManagement_1.default.getTrainerById);
exports.default = TrainerManagementRouter;

"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const TrainingApplicationManagement_1 = __importDefault(require("../../Controller/Admin/TrainingApplicationManagement"));
const AdminMiddleware_1 = require("../../Lib/Utils/AdminMiddleware");
const TrainingApplicationManagementRouter = (0, express_1.Router)();
// All routes require admin authentication and application-management feature permission
TrainingApplicationManagementRouter.use(AdminMiddleware_1.adminMiddleware);
TrainingApplicationManagementRouter.use(AdminMiddleware_1.activeAdminMiddleware);
TrainingApplicationManagementRouter.use((0, AdminMiddleware_1.featurePermissionMiddleware)('application-management'));
// Get all training applications with filters and pagination
TrainingApplicationManagementRouter.get('/applications', TrainingApplicationManagement_1.default.getAllTrainingApplications);
// Get training applications by specific training
TrainingApplicationManagementRouter.get('/applications/training/:trainingId', TrainingApplicationManagement_1.default.getApplicationsByTraining);
// Get training application statistics
TrainingApplicationManagementRouter.get('/applications/stats', TrainingApplicationManagement_1.default.getTrainingApplicationStats);
// Update single training application status
TrainingApplicationManagementRouter.put('/applications/:applicationId/status', TrainingApplicationManagement_1.default.updateTrainingApplicationStatus);
// Bulk update training application statuses
TrainingApplicationManagementRouter.put('/applications/bulk/status', TrainingApplicationManagement_1.default.bulkUpdateTrainingApplicationStatus);
exports.default = TrainingApplicationManagementRouter;

"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const TrainingListManagement_1 = __importDefault(require("../../Controller/Admin/TrainingListManagement"));
const TrainingEditController_1 = __importDefault(require("../../Controller/Admin/TrainingEditController"));
const AdminMiddleware_1 = require("../../Lib/Utils/AdminMiddleware");
const TrainingListManagementRouter = (0, express_1.Router)();
// All routes require admin authentication and training-management feature permission
TrainingListManagementRouter.use(AdminMiddleware_1.adminMiddleware);
TrainingListManagementRouter.use(AdminMiddleware_1.activeAdminMiddleware);
TrainingListManagementRouter.use((0, AdminMiddleware_1.featurePermissionMiddleware)('training-management'));
// Get all trainings with filters and pagination
TrainingListManagementRouter.get('/list', TrainingListManagement_1.default.getAllTrainings);
// Get training statistics (must be before /:id to avoid conflict)
TrainingListManagementRouter.get('/stats/overview', TrainingListManagement_1.default.getTrainingStatistics);
// Get trainings by corporate (must be before /:id to avoid conflict)
TrainingListManagementRouter.get('/corporate/:corporateId', TrainingListManagement_1.default.getTrainingsByCorporate);
// Update training status (must be before /:id route for specificity)
TrainingListManagementRouter.patch('/:id/status', TrainingEditController_1.default.updateTrainingStatus);
// Edit training (admin can edit any training)
TrainingListManagementRouter.put('/:id', TrainingEditController_1.default.updateTraining);
// Get training details by ID (should be last among /:id routes)
TrainingListManagementRouter.get('/:id', TrainingListManagement_1.default.getTrainingDetails);
exports.default = TrainingListManagementRouter;

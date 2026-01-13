"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const AdminManagement_1 = __importDefault(require("../../Controller/Admin/AdminManagement"));
const AdminMiddleware_1 = require("../../Lib/Utils/AdminMiddleware");
const AdminManagementRouter = (0, express_1.Router)();
// Public routes
AdminManagementRouter.post('/login', AdminManagement_1.default.login);
AdminManagementRouter.get('/features', AdminManagement_1.default.getAllFeatures);
// Protected routes - require admin authentication
AdminManagementRouter.use(AdminMiddleware_1.adminMiddleware);
AdminManagementRouter.use(AdminMiddleware_1.activeAdminMiddleware);
// Admin profile routes (accessible by all admins)
AdminManagementRouter.get('/profile', AdminManagement_1.default.getProfile);
AdminManagementRouter.put('/profile', AdminManagement_1.default.updateProfile);
// Feature permission check
AdminManagementRouter.get('/permission/:feature', AdminManagement_1.default.checkFeaturePermission);
// Super Admin only routes
AdminManagementRouter.use(AdminMiddleware_1.superAdminMiddleware);
// Admin management routes
AdminManagementRouter.post('/create', AdminManagement_1.default.createAdmin);
AdminManagementRouter.get('/list', AdminManagement_1.default.getAllAdmins);
AdminManagementRouter.put('/:id', AdminManagement_1.default.updateAdmin);
AdminManagementRouter.delete('/:id', AdminManagement_1.default.deleteAdmin);
AdminManagementRouter.get('/stats', AdminManagement_1.default.getAdminStats);
exports.default = AdminManagementRouter;

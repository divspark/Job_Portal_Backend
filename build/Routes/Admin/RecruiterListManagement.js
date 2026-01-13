"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const RecruiterListManagement_1 = __importDefault(require("../../Controller/Admin/RecruiterListManagement"));
const AdminMiddleware_1 = require("../../Lib/Utils/AdminMiddleware");
const RecruiterListManagementRouter = (0, express_1.Router)();
// Apply admin middleware to all routes
RecruiterListManagementRouter.use(AdminMiddleware_1.adminMiddleware);
RecruiterListManagementRouter.use(AdminMiddleware_1.activeAdminMiddleware);
RecruiterListManagementRouter.use((0, AdminMiddleware_1.featurePermissionMiddleware)('recruiter-management'));
// Recruiter List Management Routes
RecruiterListManagementRouter.get('/', RecruiterListManagement_1.default.getAllRecruiters);
RecruiterListManagementRouter.get('/stats', RecruiterListManagement_1.default.getRecruiterStats);
RecruiterListManagementRouter.get('/:id', RecruiterListManagement_1.default.getRecruiterDetails);
exports.default = RecruiterListManagementRouter;

"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const DashboardController_1 = __importDefault(require("../../Controller/Admin/DashboardController"));
const AdminMiddleware_1 = require("../../Lib/Utils/AdminMiddleware");
const AdminDashboardRouter = (0, express_1.Router)();
// All routes require admin authentication
AdminDashboardRouter.use(AdminMiddleware_1.adminMiddleware);
AdminDashboardRouter.use(AdminMiddleware_1.activeAdminMiddleware);
// Get admin dashboard overview
AdminDashboardRouter.get('/', DashboardController_1.default.getDashboardOverview);
exports.default = AdminDashboardRouter;

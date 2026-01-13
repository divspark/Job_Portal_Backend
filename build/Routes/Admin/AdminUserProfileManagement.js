"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const AdminUserProfileManagement_1 = __importDefault(require("../../Controller/Admin/AdminUserProfileManagement"));
const AdminUserProfileManagementRouter = (0, express_1.Router)();
// Admin User Profile Management Routes
AdminUserProfileManagementRouter.get('/:userId/profile', AdminUserProfileManagement_1.default.getUserProfile);
AdminUserProfileManagementRouter.put('/:userId/profile', AdminUserProfileManagement_1.default.updateUserProfile);
exports.default = AdminUserProfileManagementRouter;

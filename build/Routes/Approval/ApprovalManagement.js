"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const ApprovalManagement_1 = __importDefault(require("../../Controller/Approval/ApprovalManagement"));
const AdminMiddleware_1 = require("../../Lib/Utils/AdminMiddleware");
const ApprovalManagementRouter = (0, express_1.Router)();
// Protected routes - require admin authentication and active status
ApprovalManagementRouter.use(AdminMiddleware_1.adminMiddleware);
ApprovalManagementRouter.use(AdminMiddleware_1.activeAdminMiddleware);
// Routes that require approval-management feature permission
ApprovalManagementRouter.use((0, AdminMiddleware_1.featurePermissionMiddleware)('approval-management'));
// Get approval dashboard (overview)
ApprovalManagementRouter.get('/dashboard', ApprovalManagement_1.default.getApprovalDashboard);
// Get all approvals with filtering and pagination
ApprovalManagementRouter.get('/list', ApprovalManagement_1.default.getAllApprovals);
// Get approval statistics
ApprovalManagementRouter.get('/stats', ApprovalManagement_1.default.getApprovalStats);
// Get single approval details
ApprovalManagementRouter.get('/:id', ApprovalManagement_1.default.getApprovalDetails);
// Update approval data (edit unapproved data)
ApprovalManagementRouter.put('/:id', ApprovalManagement_1.default.updateApproval);
// Review approval (approve/reject)
ApprovalManagementRouter.patch('/:id/review', ApprovalManagement_1.default.reviewApproval);
// Bulk review approvals
ApprovalManagementRouter.patch('/bulk-review', ApprovalManagement_1.default.bulkReviewApprovals);
exports.default = ApprovalManagementRouter;

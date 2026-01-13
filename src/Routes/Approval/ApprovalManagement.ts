import { Router } from 'express';
import ApprovalManagementController from '../../Controller/Approval/ApprovalManagement';
import { adminMiddleware, activeAdminMiddleware, featurePermissionMiddleware } from '../../Lib/Utils/AdminMiddleware';

const ApprovalManagementRouter: Router = Router();

// Protected routes - require admin authentication and active status
ApprovalManagementRouter.use(adminMiddleware);
ApprovalManagementRouter.use(activeAdminMiddleware);

// Routes that require approval-management feature permission
ApprovalManagementRouter.use(featurePermissionMiddleware('approval-management'));

// Get approval dashboard (overview)
ApprovalManagementRouter.get('/dashboard', ApprovalManagementController.getApprovalDashboard);

// Get all approvals with filtering and pagination
ApprovalManagementRouter.get('/list', ApprovalManagementController.getAllApprovals);

// Get approval statistics
ApprovalManagementRouter.get('/stats', ApprovalManagementController.getApprovalStats);

// Get single approval details
ApprovalManagementRouter.get('/:id', ApprovalManagementController.getApprovalDetails);

// Update approval data (edit unapproved data)
ApprovalManagementRouter.put('/:id', ApprovalManagementController.updateApproval);

// Review approval (approve/reject)
ApprovalManagementRouter.patch('/:id/review', ApprovalManagementController.reviewApproval);

// Bulk review approvals
ApprovalManagementRouter.patch('/bulk-review', ApprovalManagementController.bulkReviewApprovals);

export default ApprovalManagementRouter;

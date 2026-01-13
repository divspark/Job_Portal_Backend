import { Router } from 'express';
import ApprovalManagementController from '../../Controller/Approval/ApprovalManagement';

const PublicApprovalRouter: Router = Router();

// Public route for creating approval requests (accessible to everyone)
PublicApprovalRouter.post('/submit', ApprovalManagementController.createApproval);

export default PublicApprovalRouter;

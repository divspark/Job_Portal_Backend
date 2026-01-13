import { Router } from 'express';
import CorporateListManagementController from '../../Controller/Admin/CorporateListManagement';
import { adminMiddleware, activeAdminMiddleware, featurePermissionMiddleware } from '../../Lib/Utils/AdminMiddleware';

const CorporateListManagementRouter = Router();

// Apply admin middleware to all routes
CorporateListManagementRouter.use(adminMiddleware);
CorporateListManagementRouter.use(activeAdminMiddleware);
CorporateListManagementRouter.use(featurePermissionMiddleware('corporate-management'));

// Corporate List Management Routes
CorporateListManagementRouter.get('/', CorporateListManagementController.getAllCorporates);
CorporateListManagementRouter.get('/stats', CorporateListManagementController.getCorporateStats);
CorporateListManagementRouter.get('/:id', CorporateListManagementController.getCorporateDetails);

export default CorporateListManagementRouter;

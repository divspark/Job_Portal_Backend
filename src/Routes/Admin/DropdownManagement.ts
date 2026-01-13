import { Router } from 'express';
import DropdownManagementController from '../../Controller/Admin/DropdownManagement';
import { adminMiddleware, activeAdminMiddleware, featurePermissionMiddleware } from '../../Lib/Utils/AdminMiddleware';

const DropdownManagementRouter: Router = Router();

// All routes require admin authentication and dropdown-management feature permission
DropdownManagementRouter.use(adminMiddleware);
DropdownManagementRouter.use(activeAdminMiddleware);
DropdownManagementRouter.use(featurePermissionMiddleware('dropdown-management'));

// Dropdown CRUD operations
DropdownManagementRouter.post('/', DropdownManagementController.createDropdown);
DropdownManagementRouter.get('/', DropdownManagementController.getAllDropdowns);
DropdownManagementRouter.get('/stats', DropdownManagementController.getDropdownStats);

// Dropdown operations by dropdownId
DropdownManagementRouter.get('/:dropdownId', DropdownManagementController.getDropdownDetails);
DropdownManagementRouter.put('/:dropdownId', DropdownManagementController.updateDropdown);

// Values operations for specific dropdown
DropdownManagementRouter.get('/:dropdownId/values', DropdownManagementController.getDropdownValues);
DropdownManagementRouter.post('/:dropdownId/values', DropdownManagementController.addValue);
DropdownManagementRouter.put('/:dropdownId/values', DropdownManagementController.updateValue);
DropdownManagementRouter.delete('/:dropdownId/values', DropdownManagementController.removeValue);
DropdownManagementRouter.patch('/:dropdownId/values/toggle', DropdownManagementController.toggleValueStatus);
DropdownManagementRouter.patch('/:dropdownId/values/reorder', DropdownManagementController.reorderValues);

// Bulk operations
DropdownManagementRouter.post('/:dropdownId/values/bulk-add', DropdownManagementController.bulkAddValues);

export default DropdownManagementRouter;

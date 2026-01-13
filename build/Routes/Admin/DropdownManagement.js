"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const DropdownManagement_1 = __importDefault(require("../../Controller/Admin/DropdownManagement"));
const AdminMiddleware_1 = require("../../Lib/Utils/AdminMiddleware");
const DropdownManagementRouter = (0, express_1.Router)();
// All routes require admin authentication and dropdown-management feature permission
DropdownManagementRouter.use(AdminMiddleware_1.adminMiddleware);
DropdownManagementRouter.use(AdminMiddleware_1.activeAdminMiddleware);
DropdownManagementRouter.use((0, AdminMiddleware_1.featurePermissionMiddleware)('dropdown-management'));
// Dropdown CRUD operations
DropdownManagementRouter.post('/', DropdownManagement_1.default.createDropdown);
DropdownManagementRouter.get('/', DropdownManagement_1.default.getAllDropdowns);
DropdownManagementRouter.get('/stats', DropdownManagement_1.default.getDropdownStats);
// Dropdown operations by dropdownId
DropdownManagementRouter.get('/:dropdownId', DropdownManagement_1.default.getDropdownDetails);
DropdownManagementRouter.put('/:dropdownId', DropdownManagement_1.default.updateDropdown);
// Values operations for specific dropdown
DropdownManagementRouter.get('/:dropdownId/values', DropdownManagement_1.default.getDropdownValues);
DropdownManagementRouter.post('/:dropdownId/values', DropdownManagement_1.default.addValue);
DropdownManagementRouter.put('/:dropdownId/values', DropdownManagement_1.default.updateValue);
DropdownManagementRouter.delete('/:dropdownId/values', DropdownManagement_1.default.removeValue);
DropdownManagementRouter.patch('/:dropdownId/values/toggle', DropdownManagement_1.default.toggleValueStatus);
DropdownManagementRouter.patch('/:dropdownId/values/reorder', DropdownManagement_1.default.reorderValues);
// Bulk operations
DropdownManagementRouter.post('/:dropdownId/values/bulk-add', DropdownManagement_1.default.bulkAddValues);
exports.default = DropdownManagementRouter;

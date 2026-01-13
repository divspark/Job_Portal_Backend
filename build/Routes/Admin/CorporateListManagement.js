"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const CorporateListManagement_1 = __importDefault(require("../../Controller/Admin/CorporateListManagement"));
const AdminMiddleware_1 = require("../../Lib/Utils/AdminMiddleware");
const CorporateListManagementRouter = (0, express_1.Router)();
// Apply admin middleware to all routes
CorporateListManagementRouter.use(AdminMiddleware_1.adminMiddleware);
CorporateListManagementRouter.use(AdminMiddleware_1.activeAdminMiddleware);
CorporateListManagementRouter.use((0, AdminMiddleware_1.featurePermissionMiddleware)('corporate-management'));
// Corporate List Management Routes
CorporateListManagementRouter.get('/', CorporateListManagement_1.default.getAllCorporates);
CorporateListManagementRouter.get('/stats', CorporateListManagement_1.default.getCorporateStats);
CorporateListManagementRouter.get('/:id', CorporateListManagement_1.default.getCorporateDetails);
exports.default = CorporateListManagementRouter;

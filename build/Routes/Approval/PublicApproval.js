"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const ApprovalManagement_1 = __importDefault(require("../../Controller/Approval/ApprovalManagement"));
const PublicApprovalRouter = (0, express_1.Router)();
// Public route for creating approval requests (accessible to everyone)
PublicApprovalRouter.post('/submit', ApprovalManagement_1.default.createApproval);
exports.default = PublicApprovalRouter;

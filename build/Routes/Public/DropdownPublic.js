"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const DropdownPublic_1 = __importDefault(require("../../Controller/Public/DropdownPublic"));
const DropdownPublicRouter = (0, express_1.Router)();
// Public route for getting dropdown values (no authentication required)
DropdownPublicRouter.get('/:dropdownId/values', DropdownPublic_1.default.getDropdownValues);
exports.default = DropdownPublicRouter;

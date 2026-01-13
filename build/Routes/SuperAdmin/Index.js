"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const SectorSpecialization_1 = __importDefault(require("./SectorSpecialization"));
const Skill_1 = __importDefault(require("./Skill"));
const SuperAdminRouter = (0, express_1.Router)();
// Add all super admin routes here
SuperAdminRouter.use('/sector-specialization', SectorSpecialization_1.default);
SuperAdminRouter.use('/skill', Skill_1.default);
exports.default = SuperAdminRouter;

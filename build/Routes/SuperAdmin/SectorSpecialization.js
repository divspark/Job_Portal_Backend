"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const SectorSpecialization_1 = __importDefault(require("../../Controller/SuperAdmin/SectorSpecialization"));
const SectorSpecializationRouter = (0, express_1.Router)();
// CRUD routes for sector specialization
SectorSpecializationRouter.post('/', SectorSpecialization_1.default.create);
SectorSpecializationRouter.get('/', SectorSpecialization_1.default.getAll);
SectorSpecializationRouter.put('/:id', SectorSpecialization_1.default.update);
SectorSpecializationRouter.put('/status/:id', SectorSpecialization_1.default.toggleStatus);
SectorSpecializationRouter.delete('/:id', SectorSpecialization_1.default.delete);
exports.default = SectorSpecializationRouter;

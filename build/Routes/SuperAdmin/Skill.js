"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const SkillController_1 = __importDefault(require("../../Controller/SuperAdmin/SkillController"));
const router = express_1.default.Router();
router.post('/create', SkillController_1.default.create);
router.get('/list', SkillController_1.default.getAll);
router.get('/:id', SkillController_1.default.getById);
router.put('/:id', SkillController_1.default.update);
router.delete('/:id', SkillController_1.default.delete);
router.patch('/:id/toggle-status', SkillController_1.default.toggleStatus);
exports.default = router;

"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const CorporateMultiStage_1 = __importDefault(require("../../Controller/Auth/CorporateMultiStage"));
const Middleware_1 = require("../../Lib/Utils/Middleware");
const CorporateMultiStageAuthRouter = (0, express_1.Router)();
// Public routes (no authentication required)
CorporateMultiStageAuthRouter.post('/signup/stage1', CorporateMultiStage_1.default.signupStage1);
CorporateMultiStageAuthRouter.post('/login', CorporateMultiStage_1.default.login);
// Protected routes (require authentication)
CorporateMultiStageAuthRouter.use(Middleware_1.middleware);
CorporateMultiStageAuthRouter.post('/signup/stage2', CorporateMultiStage_1.default.signupStage2);
exports.default = CorporateMultiStageAuthRouter;

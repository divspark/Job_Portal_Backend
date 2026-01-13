"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const AuthDebug_1 = require("../Controller/Debug/AuthDebug");
const DebugRouter = (0, express_1.Router)();
// Debug endpoint to test token parsing
DebugRouter.get('/debug/token', AuthDebug_1.debugToken);
exports.default = DebugRouter;

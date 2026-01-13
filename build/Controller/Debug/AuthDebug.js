"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.debugToken = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const ResponseCode_1 = require("../../Lib/Utils/ResponseCode");
const debugToken = (req, res) => {
    var _a;
    const authHeader = req.headers.authorization;
    if (!authHeader) {
        res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
            status: false,
            message: 'No credentials sent!'
        });
        return;
    }
    try {
        // Extract token from "Bearer <token>"
        const token = authHeader.split(' ')[1];
        if (!token) {
            res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
                status: false,
                message: 'Invalid token format'
            });
            return;
        }
        const decrypted = jsonwebtoken_1.default.verify(token, (_a = process.env.JWT_SECRET) !== null && _a !== void 0 ? _a : '');
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
            status: true,
            message: 'Token debug successful',
            data: {
                decoded: decrypted,
                path: req.path,
                pathParts: req.path.split('/'),
                role: req.path.split('/')[1],
                jwtSecret: process.env.JWT_SECRET ? 'Set' : 'Not Set'
            }
        });
    }
    catch (error) {
        res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
            status: false,
            message: 'Token verification failed',
            error: error.message
        });
    }
};
exports.debugToken = debugToken;
exports.default = { debugToken: exports.debugToken };

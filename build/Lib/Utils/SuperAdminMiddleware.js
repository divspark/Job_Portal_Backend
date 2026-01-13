"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.superAdminMiddleware = void 0;
const ResponseCode_1 = require("./ResponseCode");
const User_1 = __importDefault(require("../../Model/User"));
const superAdminMiddleware = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        // First check if User was set by the auth middleware
        if (!req.User || !req.User._id) {
            res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
                status: false,
                message: 'Authentication required!'
            });
            return;
        }
        // Find the user and check if they are an admin
        const user = yield User_1.default.findById(req.User._id);
        if (!user || user.role !== 'super-admin') {
            res.status(ResponseCode_1.ResponseCode.FORBIDDEN).json({
                status: false,
                message: 'Super Admin access required!'
            });
            return;
        }
        next();
    }
    catch (error) {
        res.status(ResponseCode_1.ResponseCode.SERVER_ERROR).json({
            status: false,
            message: 'Server error!'
        });
    }
});
exports.superAdminMiddleware = superAdminMiddleware;

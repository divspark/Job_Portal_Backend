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
const ErrorHandler_1 = require("../../Lib/Utils/ErrorHandler");
const ResponseCode_1 = require("../../Lib/Utils/ResponseCode");
const Corporate_1 = __importDefault(require("../../Model/Corporate"));
const bcrypt_1 = __importDefault(require("bcrypt"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const createToken = (payload) => {
    var _a;
    return jsonwebtoken_1.default.sign(payload, (_a = process.env.JWT_SECRET) !== null && _a !== void 0 ? _a : '', { expiresIn: '24h' });
};
const register = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        // Validate input
        yield (0, ErrorHandler_1.InputValidator)(req.body, {
            'basicInformation.companyName': 'string',
            'basicInformation.companyContactNumber.number': 'string',
            'basicInformation.companyContactNumber.countryCode': 'string',
            'basicInformation.companyEmail': 'required|email',
            'basicInformation.password': 'required|string',
            'basicInformation.companyType': 'string',
            'spocInformation.fullName': 'string',
            'spocInformation.contactNumber.number': 'string',
            'spocInformation.contactNumber.countryCode': 'string',
            'spocInformation.email': 'email'
        });
        // Hash password
        const salt = yield bcrypt_1.default.genSalt(10);
        const hashedPassword = yield bcrypt_1.default.hash(req.body.basicInformation.password, salt);
        req.body.basicInformation.password = hashedPassword;
        // Create new corporate account
        const corporate = new Corporate_1.default({
            basicInformation: req.body.basicInformation,
            spocInformation: req.body.spocInformation,
            status: 'pending' // Should be pending until all stages complete
        });
        yield corporate.save();
        // Generate token
        const token = createToken({
            _id: corporate._id,
            email: req.body.basicInformation.companyEmail,
            role: 'corporate'
        });
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
            status: true,
            message: 'Registration successful',
            data: {
                token,
                companyName: req.body.basicInformation.companyName,
                companyEmail: req.body.basicInformation.companyEmail,
                role: 'corporate',
                signupProgress: corporate.signupProgress,
                completedStages: corporate.completedStages,
                currentStage: corporate.currentStage,
                status: corporate.status,
                isVerified: corporate.isVerified
            }
        });
    }
    catch (error) {
        (0, ErrorHandler_1.dbError)(error, res);
    }
});
const login = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        yield (0, ErrorHandler_1.InputValidator)(req.body, {
            email: 'required|email',
            password: 'required|string'
        });
        const corporate = yield Corporate_1.default.findOne({
            'basicInformation.companyEmail': req.body.email
        });
        if (!corporate) {
            res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
                status: false,
                message: 'Invalid email or password'
            });
            return;
        }
        // Verify password
        const isValidPassword = yield bcrypt_1.default.compare(req.body.password, corporate.basicInformation.password);
        if (!isValidPassword) {
            res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
                status: false,
                message: 'Invalid email or password'
            });
            return;
        }
        // Generate new token
        const token = createToken({
            _id: corporate._id,
            email: corporate.basicInformation.companyEmail,
            role: 'corporate'
        });
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
            status: true,
            message: 'Login successful',
            data: {
                token,
                companyName: corporate.basicInformation.companyName,
                companyEmail: corporate.basicInformation.companyEmail,
                role: 'corporate',
                signupProgress: corporate.signupProgress,
                completedStages: corporate.completedStages,
                currentStage: corporate.currentStage,
                status: corporate.status,
                isVerified: corporate.isVerified
            }
        });
    }
    catch (error) {
        (0, ErrorHandler_1.dbError)(error, res);
    }
});
const CorporateAuthController = {
    register,
    login
};
exports.default = CorporateAuthController;

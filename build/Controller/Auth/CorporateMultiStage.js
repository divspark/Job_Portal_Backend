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
const createToken = (data) => {
    var _a;
    return jsonwebtoken_1.default.sign(data, (_a = process.env.JWT_SECRET) !== null && _a !== void 0 ? _a : '', { expiresIn: '24h' });
};
// Stage 1: Basic Company Information
const signupStage1 = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        console.log('=== Corporate Stage 1 - START ===');
        console.log('Request body:', JSON.stringify(req.body, null, 2));
        console.log('Request headers:', req.headers);
        // Skip validation for now to focus on core functionality
        // Validate required fields
        if (!req.body.basicInformation || !req.body.spocInformation) {
            res.status(ResponseCode_1.ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: 'Both basicInformation and spocInformation are required'
            });
            return;
        }
        // Check if company already exists
        const existingCorporate = yield Corporate_1.default.findOne({
            'basicInformation.companyEmail': req.body.basicInformation.companyEmail
        });
        if (existingCorporate) {
            res.status(ResponseCode_1.ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: 'Company with this email already exists'
            });
            return;
        }
        // Hash password
        const salt = yield bcrypt_1.default.genSalt(10);
        const hashedPassword = yield bcrypt_1.default.hash(req.body.basicInformation.password, salt);
        // Create corporate with stage 1 data
        const corporate = new Corporate_1.default({
            basicInformation: Object.assign(Object.assign({}, req.body.basicInformation), { password: hashedPassword }),
            spocInformation: req.body.spocInformation,
            signupProgress: 50, // 50% after stage 1 (2 stages total: stage1 + stage2)
            completedStages: [1],
            currentStage: 2,
            nextStage: 2,
            status: 'pending'
        });
        yield corporate.save();
        // Generate token
        const token = createToken({
            _id: corporate._id,
            email: corporate.basicInformation.companyEmail,
            role: 'corporate'
        });
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
            status: true,
            message: 'Stage 1 completed successfully',
            data: {
                _id: corporate._id.toString(), // ✅ Added corporate ID
                token,
                companyName: corporate.basicInformation.companyName,
                companyEmail: corporate.basicInformation.companyEmail,
                role: 'corporate',
                signupProgress: corporate.signupProgress,
                completedStages: corporate.completedStages,
                currentStage: corporate.currentStage,
                nextStage: corporate.nextStage,
                status: corporate.status,
                isVerified: corporate.isVerified
            }
        });
    }
    catch (error) {
        console.error('Error in signupStage1:', error);
        (0, ErrorHandler_1.dbError)(error, res);
    }
});
// Stage 2: Company Details and Bank Information (Frontend Form Completion)
const signupStage2 = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        console.log('=== Corporate Stage 2 - START ===');
        console.log('Request body:', JSON.stringify(req.body, null, 2));
        const userId = (_a = req.User) === null || _a === void 0 ? void 0 : _a._id;
        if (!userId) {
            res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
                status: false,
                message: 'Authentication required'
            });
            return;
        }
        // Find corporate user
        const corporate = yield Corporate_1.default.findById(userId);
        if (!corporate) {
            res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Corporate account not found'
            });
            return;
        }
        // Prepare stage 2 data based on frontend payload structure
        const stage2Data = {
            // Address information (common for both company types)
            currentAddress: req.body.currentAddress,
            city: req.body.city,
            state: req.body.state,
            pincode: req.body.pincode,
            // Company-specific information
            industryType: req.body.industryType, // Only for private companies
            panCardNumber: req.body.panCardNumber,
            panCardFile: req.body.panCardFile,
            gstin: req.body.gstin,
            // Bank details
            bankName: req.body.bankName,
            bankAccountNumber: req.body.bankAccountNumber,
            ifscCode: req.body.ifscCode,
            chequeOrStatementFile: req.body.chequeOrStatementFile
        };
        // Update corporate with stage 2 data
        Object.assign(corporate, stage2Data);
        corporate.signupProgress = 100; // 100% after stage 2
        corporate.completedStages = [1, 2];
        corporate.currentStage = 2;
        corporate.nextStage = undefined; // No more stages
        corporate.status = 'pending'; // ✅ Pending until admin approval
        yield corporate.save();
        // Generate new token
        const token = createToken({
            _id: corporate._id,
            email: corporate.basicInformation.companyEmail,
            role: 'corporate'
        });
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
            status: true,
            message: 'Corporate signup completed successfully!',
            data: {
                _id: corporate._id.toString(), // ✅ Added corporate ID
                token,
                companyName: corporate.basicInformation.companyName,
                companyEmail: corporate.basicInformation.companyEmail,
                role: 'corporate',
                signupProgress: corporate.signupProgress,
                completedStages: corporate.completedStages,
                currentStage: corporate.currentStage,
                nextStage: corporate.nextStage,
                status: corporate.status,
                isVerified: corporate.isVerified
            }
        });
    }
    catch (error) {
        console.error('Error in signupStage2:', error);
        (0, ErrorHandler_1.dbError)(error, res);
    }
});
// Login function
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
        // Generate token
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
                nextStage: corporate.nextStage,
                status: corporate.status,
                isVerified: corporate.isVerified
            }
        });
    }
    catch (error) {
        console.error('Error in login:', error);
        (0, ErrorHandler_1.dbError)(error, res);
    }
});
// Get signup progress
const getProgress = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c, _d, _e, _f, _g, _h;
    try {
        const userId = (_a = req.User) === null || _a === void 0 ? void 0 : _a._id;
        if (!userId) {
            res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
                status: false,
                message: 'Authentication required'
            });
            return;
        }
        // Find corporate user
        const corporate = yield Corporate_1.default.findById(userId);
        if (!corporate) {
            res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Corporate account not found'
            });
            return;
        }
        // Use progress data stored in the database (already set by signup stages)
        const actualProgress = corporate.signupProgress || 0;
        const actualCompletedStages = corporate.completedStages || [];
        const actualCurrentStage = corporate.currentStage || 1;
        // Define stage names for corporate (2 stages)
        const STAGE_NAMES = {
            1: 'Basic Information & SPOC Details',
            2: 'Company Details & Bank Information'
        };
        // Return complete profile data (same as profile API)
        const corporateAny = corporate;
        const response = {
            _id: corporate._id,
            basicInformation: {
                companyName: (_b = corporate.basicInformation) === null || _b === void 0 ? void 0 : _b.companyName,
                companyLogo: (_c = corporate.basicInformation) === null || _c === void 0 ? void 0 : _c.companyLogo,
                companyContactNumber: (_d = corporate.basicInformation) === null || _d === void 0 ? void 0 : _d.companyContactNumber,
                companyEmail: (_e = corporate.basicInformation) === null || _e === void 0 ? void 0 : _e.companyEmail,
                websiteURL: (_f = corporate.basicInformation) === null || _f === void 0 ? void 0 : _f.websiteURL,
                companyType: (_g = corporate.basicInformation) === null || _g === void 0 ? void 0 : _g.companyType,
                companyDescription: (_h = corporateAny.basicInformation) === null || _h === void 0 ? void 0 : _h.companyDescription
            },
            spocInformation: corporate.spocInformation,
            // Address & Location
            currentAddress: corporateAny.currentAddress,
            city: corporateAny.city,
            state: corporateAny.state,
            pincode: corporateAny.pincode,
            industryType: corporateAny.industryType,
            // Documents
            panCardNumber: corporateAny.panCardNumber,
            panCardFile: corporateAny.panCardFile,
            gstin: corporateAny.gstin,
            // Bank Details
            bankName: corporateAny.bankName,
            bankAccountNumber: corporateAny.bankAccountNumber,
            ifscCode: corporateAny.ifscCode,
            cancelledChequeImage: corporateAny.chequeOrStatementFile,
            // Status & Progress
            status: corporate.status,
            isVerified: corporateAny.isVerified,
            signupProgress: actualProgress,
            completedStages: actualCompletedStages,
            currentStage: actualCurrentStage,
            totalStages: 2,
            stageNames: STAGE_NAMES,
            // System Fields
            role: "corporate",
            addedBy: corporateAny.addedBy,
            createdAt: corporate.createdAt,
            updatedAt: corporate.updatedAt
        };
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
            status: true,
            message: 'Progress retrieved successfully',
            data: response
        });
    }
    catch (error) {
        console.error('Error in getProgress:', error);
        (0, ErrorHandler_1.dbError)(error, res);
    }
});
// Simple test endpoint
const test = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    res.status(200).json({
        status: true,
        message: 'Test endpoint working',
        data: { body: req.body }
    });
});
const CorporateMultiStageAuthController = {
    signupStage1,
    signupStage2,
    login,
    getProgress,
    test
};
exports.default = CorporateMultiStageAuthController;

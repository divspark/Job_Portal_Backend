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
exports.GetCorporateProfile = void 0;
const ResponseCode_1 = require("../../Lib/Utils/ResponseCode");
const Corporate_1 = __importDefault(require("../../Model/Corporate"));
const ErrorHandler_1 = require("../../Lib/Utils/ErrorHandler");
const GetCorporateProfile = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const corporate = yield Corporate_1.default.findById((_a = req.User) === null || _a === void 0 ? void 0 : _a._id).select('-basicInformation.password');
        if (!corporate) {
            res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Corporate profile not found'
            });
            return;
        }
        const corporateAny = corporate;
        const response = {
            _id: corporate._id,
            basicInformation: {
                companyName: corporate.basicInformation.companyName,
                companyLogo: corporate.basicInformation.companyLogo,
                companyContactNumber: corporate.basicInformation.companyContactNumber,
                companyEmail: corporate.basicInformation.companyEmail,
                websiteURL: corporate.basicInformation.websiteURL,
                companyType: corporate.basicInformation.companyType,
                companyDescription: corporateAny.basicInformation.companyDescription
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
            signupProgress: corporateAny.signupProgress,
            completedStages: corporateAny.completedStages,
            currentStage: corporateAny.currentStage,
            // System Fields
            role: "corporate",
            addedBy: corporateAny.addedBy,
            createdAt: corporate.createdAt,
            updatedAt: corporate.updatedAt
        };
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
            status: true,
            message: 'Profile retrieved successfully',
            data: response
        });
    }
    catch (error) {
        (0, ErrorHandler_1.dbError)(error, res);
    }
});
exports.GetCorporateProfile = GetCorporateProfile;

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
var _a, _b, _c, _d, _e;
Object.defineProperty(exports, "__esModule", { value: true });
const bcrypt_1 = __importDefault(require("bcrypt"));
const ErrorHandler_1 = require("../../Lib/Utils/ErrorHandler");
const ResponseCode_1 = require("../../Lib/Utils/ResponseCode");
const EmailVerification_1 = __importDefault(require("../../Model/EmailVerification"));
const EmailService_1 = require("../../Lib/Utils/EmailService");
const OTP_LENGTH = parseInt((_a = process.env.EMAIL_OTP_LENGTH) !== null && _a !== void 0 ? _a : '6', 10);
const OTP_EXPIRY_MINUTES = parseInt((_b = process.env.EMAIL_OTP_EXPIRY_MINUTES) !== null && _b !== void 0 ? _b : '10', 10);
const OTP_MAX_ATTEMPTS = parseInt((_c = process.env.EMAIL_OTP_MAX_ATTEMPTS) !== null && _c !== void 0 ? _c : '5', 10);
const OTP_RESEND_COOLDOWN_SECONDS = parseInt((_d = process.env.EMAIL_OTP_RESEND_COOLDOWN_SECONDS) !== null && _d !== void 0 ? _d : '60', 10);
const OTP_MAX_RESENDS = parseInt((_e = process.env.EMAIL_OTP_MAX_RESENDS) !== null && _e !== void 0 ? _e : '5', 10);
const generateNumericOtp = (length) => {
    const digits = '0123456789';
    let otp = '';
    for (let i = 0; i < length; i++) {
        const index = Math.floor(Math.random() * digits.length);
        otp += digits.charAt(index);
    }
    return otp;
};
const getContext = (context) => {
    if (!context)
        return 'default';
    return context.trim().toLowerCase() || 'default';
};
const getRemainingResends = (resendCount) => {
    if (Number.isFinite(OTP_MAX_RESENDS) && OTP_MAX_RESENDS >= 0) {
        return Math.max(OTP_MAX_RESENDS - resendCount, 0);
    }
    return undefined;
};
const sendEmailOtp = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        yield (0, ErrorHandler_1.InputValidator)(req.body, {
            email: 'required|email'
        });
        const normalizedEmail = req.body.email.trim().toLowerCase();
        const context = getContext(req.body.context);
        const now = new Date();
        let verification = yield EmailVerification_1.default.findOne({ email: normalizedEmail, context });
        if (verification) {
            const secondsSinceLastSend = (now.getTime() - verification.lastSentAt.getTime()) / 1000;
            if (secondsSinceLastSend < OTP_RESEND_COOLDOWN_SECONDS) {
                res.status(ResponseCode_1.ResponseCode.FORBIDDEN).json({
                    status: false,
                    message: `OTP recently sent. Please wait ${Math.ceil(OTP_RESEND_COOLDOWN_SECONDS - secondsSinceLastSend)} seconds before requesting a new one.`
                });
                return;
            }
            if (Number.isFinite(OTP_MAX_RESENDS) &&
                OTP_MAX_RESENDS >= 0 &&
                verification.resendCount >= OTP_MAX_RESENDS) {
                res.status(ResponseCode_1.ResponseCode.FORBIDDEN).json({
                    status: false,
                    message: 'Maximum OTP resend attempts reached. Please try again later.'
                });
                return;
            }
        }
        const otp = generateNumericOtp(OTP_LENGTH);
        const otpHash = yield bcrypt_1.default.hash(otp, 10);
        const expiresAt = new Date(now.getTime() + OTP_EXPIRY_MINUTES * 60 * 1000);
        if (!verification) {
            verification = new EmailVerification_1.default({
                email: normalizedEmail,
                context,
                otpHash,
                expiresAt,
                attemptCount: 0,
                resendCount: 0,
                lastSentAt: now,
                isVerified: false
            });
        }
        else {
            verification.otpHash = otpHash;
            verification.expiresAt = expiresAt;
            verification.attemptCount = 0;
            verification.lastSentAt = now;
            verification.isVerified = false;
            verification.verifiedAt = undefined;
            verification.resendCount = verification.resendCount + 1;
        }
        yield verification.save();
        const subject = 'Your verification code';
        const htmlBody = `
            <div style="font-family: Arial, sans-serif; line-height: 1.5;">
                <h2 style="color: #1f2937;">Verify your email address</h2>
                <p>Hello,</p>
                <p>Your verification code is:</p>
                <p style="font-size: 32px; letter-spacing: 8px; font-weight: bold; color: #2563eb; margin: 16px 0;">
                    ${otp}
                </p>
                <p>This code will expire in ${OTP_EXPIRY_MINUTES} minutes.</p>
                <p>If you did not request this code, you can safely ignore this email.</p>
                <p style="margin-top: 24px;">Thank you,<br/>Team</p>
            </div>
        `;
        const textBody = `Your verification code is ${otp}. It expires in ${OTP_EXPIRY_MINUTES} minutes.`;
        yield (0, EmailService_1.sendEmail)({
            to: normalizedEmail,
            subject,
            htmlBody,
            textBody
        });
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
            status: true,
            message: 'OTP sent successfully',
            data: {
                email: normalizedEmail,
                context,
                expiresAt: expiresAt.toISOString(),
                expiresInSeconds: Math.floor((expiresAt.getTime() - now.getTime()) / 1000),
                resendAvailableInSeconds: OTP_RESEND_COOLDOWN_SECONDS,
                remainingResendAttempts: getRemainingResends(verification.resendCount)
            }
        });
    }
    catch (error) {
        if (error instanceof EmailService_1.EmailServiceError) {
            res.status(ResponseCode_1.ResponseCode.SERVER_ERROR).json({
                status: false,
                message: error.message
            });
            return;
        }
        const message = error instanceof Error
            ? error.message
            : typeof error === 'string'
                ? error
                : 'Failed to send OTP';
        res.status(ResponseCode_1.ResponseCode.VALIDATION_ERROR).json({
            status: false,
            message
        });
    }
});
const verifyEmailOtp = (req, res) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        yield (0, ErrorHandler_1.InputValidator)(req.body, {
            email: 'required|email',
            otp: 'required|minLength:4|maxLength:10'
        });
        const normalizedEmail = req.body.email.trim().toLowerCase();
        const context = getContext(req.body.context);
        const otp = req.body.otp.trim();
        const now = new Date();
        const verification = yield EmailVerification_1.default.findOne({
            email: normalizedEmail,
            context
        });
        if (!verification) {
            res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'OTP not found or has expired. Please request a new code.'
            });
            return;
        }
        if (verification.isVerified && verification.verifiedAt) {
            res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
                status: true,
                message: 'Email already verified',
                data: {
                    email: normalizedEmail,
                    context,
                    verified: true,
                    verifiedAt: verification.verifiedAt.toISOString()
                }
            });
            return;
        }
        if (verification.expiresAt.getTime() < now.getTime()) {
            yield verification.deleteOne();
            res.status(ResponseCode_1.ResponseCode.FORBIDDEN).json({
                status: false,
                message: 'OTP has expired. Please request a new code.'
            });
            return;
        }
        if (verification.attemptCount >= OTP_MAX_ATTEMPTS) {
            res.status(ResponseCode_1.ResponseCode.FORBIDDEN).json({
                status: false,
                message: 'Maximum OTP verification attempts exceeded. Please request a new code.'
            });
            return;
        }
        const otpMatches = yield bcrypt_1.default.compare(otp, verification.otpHash);
        if (!otpMatches) {
            verification.attemptCount = verification.attemptCount + 1;
            yield verification.save();
            const remainingAttempts = Math.max(OTP_MAX_ATTEMPTS - verification.attemptCount, 0);
            res.status(ResponseCode_1.ResponseCode.BAD_REQUEST).json({
                status: false,
                message: 'Invalid OTP. Please try again.',
                data: {
                    remainingAttempts
                }
            });
            return;
        }
        verification.isVerified = true;
        verification.verifiedAt = now;
        verification.attemptCount = verification.attemptCount + 1;
        yield verification.save();
        res.status(ResponseCode_1.ResponseCode.SUCCESS).json({
            status: true,
            message: 'Email verified successfully',
            data: {
                email: normalizedEmail,
                context,
                verified: true,
                verifiedAt: now.toISOString()
            }
        });
    }
    catch (error) {
        const message = error instanceof Error
            ? error.message
            : typeof error === 'string'
                ? error
                : 'Failed to verify OTP';
        res.status(ResponseCode_1.ResponseCode.VALIDATION_ERROR).json({
            status: false,
            message
        });
    }
});
const EmailVerificationController = {
    sendEmailOtp,
    verifyEmailOtp
};
exports.default = EmailVerificationController;

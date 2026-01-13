import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import { InputValidator } from '../../Lib/Utils/ErrorHandler';
import { Res } from '../../Lib/DataTypes/Common';
import { ResponseCode } from '../../Lib/Utils/ResponseCode';
import {
    SendEmailOtpRequest,
    VerifyEmailOtpRequest
} from '../../Lib/DataTypes/Requests/Auth/EmailVerification';
import {
    SendEmailOtpResponse,
    VerifyEmailOtpResponse
} from '../../Lib/DataTypes/Responses/Auth/EmailVerification';
import EmailVerificationModel from '../../Model/EmailVerification';
import { EmailServiceError, sendEmail } from '../../Lib/Utils/EmailService';

const OTP_LENGTH = parseInt(process.env.EMAIL_OTP_LENGTH ?? '6', 10);
const OTP_EXPIRY_MINUTES = parseInt(process.env.EMAIL_OTP_EXPIRY_MINUTES ?? '10', 10);
const OTP_MAX_ATTEMPTS = parseInt(process.env.EMAIL_OTP_MAX_ATTEMPTS ?? '5', 10);
const OTP_RESEND_COOLDOWN_SECONDS = parseInt(
    process.env.EMAIL_OTP_RESEND_COOLDOWN_SECONDS ?? '60',
    10
);
const OTP_MAX_RESENDS = parseInt(process.env.EMAIL_OTP_MAX_RESENDS ?? '5', 10);

const generateNumericOtp = (length: number): string => {
    const digits = '0123456789';
    let otp = '';
    for (let i = 0; i < length; i++) {
        const index = Math.floor(Math.random() * digits.length);
        otp += digits.charAt(index);
    }
    return otp;
};

const getContext = (context?: string): string => {
    if (!context) return 'default';
    return context.trim().toLowerCase() || 'default';
};

const getRemainingResends = (resendCount: number): number | undefined => {
    if (Number.isFinite(OTP_MAX_RESENDS) && OTP_MAX_RESENDS >= 0) {
        return Math.max(OTP_MAX_RESENDS - resendCount, 0);
    }
    return undefined;
};

const sendEmailOtp = async (
    req: Request<any, any, SendEmailOtpRequest>,
    res: Response<Res<SendEmailOtpResponse>>
): Promise<void> => {
    try {
        await InputValidator(req.body, {
            email: 'required|email'
        });

        const normalizedEmail = req.body.email.trim().toLowerCase();
        const context = getContext(req.body.context);
        const now = new Date();

        let verification = await EmailVerificationModel.findOne({ email: normalizedEmail, context });

        if (verification) {
            const secondsSinceLastSend =
                (now.getTime() - verification.lastSentAt.getTime()) / 1000;

            if (secondsSinceLastSend < OTP_RESEND_COOLDOWN_SECONDS) {
                res.status(ResponseCode.FORBIDDEN).json({
                    status: false,
                    message: `OTP recently sent. Please wait ${Math.ceil(
                        OTP_RESEND_COOLDOWN_SECONDS - secondsSinceLastSend
                    )} seconds before requesting a new one.`
                });
                return;
            }

            if (
                Number.isFinite(OTP_MAX_RESENDS) &&
                OTP_MAX_RESENDS >= 0 &&
                verification.resendCount >= OTP_MAX_RESENDS
            ) {
                res.status(ResponseCode.FORBIDDEN).json({
                    status: false,
                    message: 'Maximum OTP resend attempts reached. Please try again later.'
                });
                return;
            }
        }

        const otp = generateNumericOtp(OTP_LENGTH);
        const otpHash = await bcrypt.hash(otp, 10);
        const expiresAt = new Date(now.getTime() + OTP_EXPIRY_MINUTES * 60 * 1000);

        if (!verification) {
            verification = new EmailVerificationModel({
                email: normalizedEmail,
                context,
                otpHash,
                expiresAt,
                attemptCount: 0,
                resendCount: 0,
                lastSentAt: now,
                isVerified: false
            });
        } else {
            verification.otpHash = otpHash;
            verification.expiresAt = expiresAt;
            verification.attemptCount = 0;
            verification.lastSentAt = now;
            verification.isVerified = false;
            verification.verifiedAt = undefined;
            verification.resendCount = verification.resendCount + 1;
        }

        await verification.save();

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

        await sendEmail({
            to: normalizedEmail,
            subject,
            htmlBody,
            textBody
        });

        res.status(ResponseCode.SUCCESS).json({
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
    } catch (error) {
        if (error instanceof EmailServiceError) {
            res.status(ResponseCode.SERVER_ERROR).json({
                status: false,
                message: error.message
            });
            return;
        }

        const message =
            error instanceof Error
                ? error.message
                : typeof error === 'string'
                    ? error
                    : 'Failed to send OTP';

        res.status(ResponseCode.VALIDATION_ERROR).json({
            status: false,
            message
        });
    }
};

const verifyEmailOtp = async (
    req: Request<any, any, VerifyEmailOtpRequest>,
    res: Response<Res<VerifyEmailOtpResponse | { remainingAttempts: number }>>
): Promise<void> => {
    try {
        await InputValidator(req.body, {
            email: 'required|email',
            otp: 'required|minLength:4|maxLength:10'
        });

        const normalizedEmail = req.body.email.trim().toLowerCase();
        const context = getContext(req.body.context);
        const otp = req.body.otp.trim();
        const now = new Date();

        const verification = await EmailVerificationModel.findOne({
            email: normalizedEmail,
            context
        });

        if (!verification) {
            res.status(ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'OTP not found or has expired. Please request a new code.'
            });
            return;
        }

        if (verification.isVerified && verification.verifiedAt) {
            res.status(ResponseCode.SUCCESS).json({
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
            await verification.deleteOne();
            res.status(ResponseCode.FORBIDDEN).json({
                status: false,
                message: 'OTP has expired. Please request a new code.'
            });
            return;
        }

        if (verification.attemptCount >= OTP_MAX_ATTEMPTS) {
            res.status(ResponseCode.FORBIDDEN).json({
                status: false,
                message: 'Maximum OTP verification attempts exceeded. Please request a new code.'
            });
            return;
        }

        const otpMatches = await bcrypt.compare(otp, verification.otpHash);

        if (!otpMatches) {
            verification.attemptCount = verification.attemptCount + 1;
            await verification.save();

            const remainingAttempts = Math.max(
                OTP_MAX_ATTEMPTS - verification.attemptCount,
                0
            );

            res.status(ResponseCode.BAD_REQUEST).json({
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
        await verification.save();

        res.status(ResponseCode.SUCCESS).json({
            status: true,
            message: 'Email verified successfully',
            data: {
                email: normalizedEmail,
                context,
                verified: true,
                verifiedAt: now.toISOString()
            }
        });
    } catch (error) {
        const message =
            error instanceof Error
                ? error.message
                : typeof error === 'string'
                    ? error
                    : 'Failed to verify OTP';

        res.status(ResponseCode.VALIDATION_ERROR).json({
            status: false,
            message
        });
    }
};

const EmailVerificationController = {
    sendEmailOtp,
    verifyEmailOtp
};

export default EmailVerificationController;


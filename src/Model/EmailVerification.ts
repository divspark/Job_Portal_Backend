import mongoose, { Schema } from 'mongoose';
import type { EmailVerificationModelType } from '../Lib/DataTypes/Models/EmailVerification';

const EmailVerificationSchema = new Schema<EmailVerificationModelType>(
    {
        email: {
            type: String,
            required: true,
            lowercase: true,
            trim: true
        },
        context: {
            type: String,
            required: true,
            default: 'default',
            lowercase: true,
            trim: true
        },
        otpHash: {
            type: String,
            required: true
        },
        expiresAt: {
            type: Date,
            required: true
        },
        attemptCount: {
            type: Number,
            default: 0
        },
        resendCount: {
            type: Number,
            default: 0
        },
        lastSentAt: {
            type: Date,
            required: true
        },
        isVerified: {
            type: Boolean,
            default: false
        },
        verifiedAt: {
            type: Date
        }
    },
    {
        timestamps: true
    }
);

EmailVerificationSchema.index({ email: 1, context: 1 }, { unique: true });
EmailVerificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const EmailVerificationModel = mongoose.model<EmailVerificationModelType>(
    'EmailVerification',
    EmailVerificationSchema
);

export default EmailVerificationModel;


import { Document } from 'mongoose';

export interface EmailVerificationModelType extends Document {
    email: string;
    context: string;
    otpHash: string;
    expiresAt: Date;
    attemptCount: number;
    resendCount: number;
    lastSentAt: Date;
    isVerified: boolean;
    verifiedAt?: Date;
    createdAt: Date;
    updatedAt: Date;
}


export interface SendEmailOtpResponse {
    email: string;
    context: string;
    expiresAt: string;
    expiresInSeconds: number;
    resendAvailableInSeconds: number;
    remainingResendAttempts?: number;
}

export interface VerifyEmailOtpResponse {
    email: string;
    context: string;
    verified: boolean;
    verifiedAt: string;
}


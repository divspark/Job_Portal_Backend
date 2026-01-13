export interface SendEmailOtpRequest {
    email: string;
    context?: string;
}

export interface VerifyEmailOtpRequest {
    email: string;
    otp: string;
    context?: string;
}


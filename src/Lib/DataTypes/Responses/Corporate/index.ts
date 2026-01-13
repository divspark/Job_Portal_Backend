export interface CorporateResponse {
    token: string;
    companyName: string;
    companyEmail: string;
    role: string;
    signupProgress?: number;
    completedStages?: number[];
    currentStage?: number;
    status?: string;
    isVerified?: boolean;
}

export interface CorporateProfileResponse {
    basicInformation: {
        companyName: string;
        companyLogo?: string;
        companyContactNumber: {
            number: string;
            countryCode: string;
        };
        companyEmail: string;
        websiteURL?: string;
        companyType: string;
    };
    spocInformation: {
        fullName: string;
        contactNumber: {
            number: string;
            countryCode: string;
        };
        email: string;
    };
    role: string;
    status: string;
    createdAt: Date;
    updatedAt: Date;
}

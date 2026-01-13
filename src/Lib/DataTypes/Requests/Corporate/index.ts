export interface CorporateRegistrationRequest {
    basicInformation: {
        companyName: string;
        companyLogo?: string;
        companyContactNumber: {
            number: string;
            countryCode: string;
        };
        companyEmail: string;
        password: string;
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
}

export interface CorporateLoginRequest {
    email: string;
    password: string;
}

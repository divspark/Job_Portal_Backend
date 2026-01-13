// Education Details Response
export type EducationDetailsResponse = {
    educationDetails: {
        degree: string;
        institution: string;
        fieldOfStudy: string;
        startDate: string;
        endDate?: string;
        currentlyStudying: boolean;
        grade?: string;
        description?: string;
        documents?: string[];
    }[];
    profileSectionsCompleted: {
        basicDetails: boolean;
        educationDetails: boolean;
        workingDetails: boolean;
        certificateDetails: boolean;
        additionalDetails: boolean;
    };
    isProfileComplete: boolean;
};

// Working Details Response
export type WorkingDetailsResponse = {
    workingDetails: {
        companyName: string;
        position: string;
        employmentType: string;
        startDate: string;
        endDate?: string;
        currentlyWorking: boolean;
        description?: string;
        achievements?: string[];
        skills?: string[];
        documents?: string[];
    }[];
    profileSectionsCompleted: {
        basicDetails: boolean;
        educationDetails: boolean;
        workingDetails: boolean;
        certificateDetails: boolean;
        additionalDetails: boolean;
    };
    isProfileComplete: boolean;
};

// Certificate Details Response
export type CertificateDetailsResponse = {
    certificateDetails: {
        certificateName: string;
        issuingOrganization: string;
        issueDate: string;
        expiryDate?: string;
        credentialId?: string;
        credentialUrl?: string;
        skills?: string[];
        description?: string;
        documents?: string[];
    }[];
    profileSectionsCompleted: {
        basicDetails: boolean;
        educationDetails: boolean;
        workingDetails: boolean;
        certificateDetails: boolean;
        additionalDetails: boolean;
    };
    isProfileComplete: boolean;
};

// Additional Details Response
export type AdditionalDetailsResponse = {
    additionalDetails: {
        languages?: {
            language: string;
            proficiency: string;
        }[];
        availability?: {
            preferredDays?: string[];
            preferredTimeSlots?: string[];
            timezone?: string;
            flexibleTimings: boolean;
        };
        trainingPreferences?: {
            preferredTrainingMode?: string[];
            preferredGroupSize?: string;
            travelWillingness: boolean;
            travelLocations?: string[];
            minimumFee?: number;
            maximumFee?: number;
        };
        socialProfiles?: {
            website?: string;
            linkedin?: string;
            twitter?: string;
            facebook?: string;
            instagram?: string;
            youtube?: string;
        };
        emergencyContact?: {
            name: string;
            relationship: string;
            phoneNumber: string;
            email: string;
        };
        references?: {
            name: string;
            position: string;
            company: string;
            phoneNumber: string;
            email: string;
            relationship: string;
        }[];
    };
    profileSectionsCompleted: {
        basicDetails: boolean;
        educationDetails: boolean;
        workingDetails: boolean;
        certificateDetails: boolean;
        additionalDetails: boolean;
    };
    isProfileComplete: boolean;
};

// Profile Section Status Response
export type ProfileSectionStatusResponse = {
    section: string;
    isCompleted: boolean;
    profileSectionsCompleted: {
        basicDetails: boolean;
        educationDetails: boolean;
        workingDetails: boolean;
        certificateDetails: boolean;
        additionalDetails: boolean;
    };
    isProfileComplete: boolean;
};

// Complete Profile Response
export type CompleteProfileResponse = {
    trainerId: string;
    name: string;
    email: string;
    profileImage?: string;
    phoneNumber: string;
    isProfileComplete: boolean;
    isApproved: boolean;
    role: string;
    profileSectionsCompleted: {
        basicDetails: boolean;
        educationDetails: boolean;
        workingDetails: boolean;
        certificateDetails: boolean;
        additionalDetails: boolean;
    };
    educationDetails?: any[];
    workingDetails?: any[];
    certificateDetails?: any[];
    additionalDetails?: any;
    createdAt: string;
    updatedAt: string;
};










// Education Details Request
export type EducationDetailsRequest = {
    educationDetails: {
        degree: string;
        institution: string;
        fieldOfStudy: string;
        startDate: string; // ISO date string
        endDate?: string; // ISO date string
        currentlyStudying: boolean;
        grade?: string;
        description?: string;
        documents?: string[]; // URLs to degree certificates
    }[];
};

// Working Details Request
export type WorkingDetailsRequest = {
    workingDetails: {
        companyName: string;
        position: string;
        employmentType: 'full-time' | 'part-time' | 'contract' | 'freelance' | 'consultant';
        startDate: string; // ISO date string
        endDate?: string; // ISO date string
        currentlyWorking: boolean;
        description?: string;
        achievements?: string[];
        skills?: string[];
        documents?: string[]; // URLs to experience letters, certificates
    }[];
};

// Certificate Details Request
export type CertificateDetailsRequest = {
    certificateDetails: {
        certificateName: string;
        issuingOrganization: string;
        issueDate: string; // ISO date string
        expiryDate?: string; // ISO date string
        credentialId?: string;
        credentialUrl?: string;
        skills?: string[];
        description?: string;
        documents?: string[]; // URLs to certificates
    }[];
};

// Additional Details Request
export type AdditionalDetailsRequest = {
    additionalDetails: {
        languages?: {
            language: string;
            proficiency: 'beginner' | 'intermediate' | 'advanced' | 'native';
        }[];
        availability?: {
            preferredDays?: string[];
            preferredTimeSlots?: string[];
            timezone?: string;
            flexibleTimings: boolean;
        };
        trainingPreferences?: {
            preferredTrainingMode?: ('online' | 'offline' | 'hybrid')[];
            preferredGroupSize?: 'small' | 'medium' | 'large' | 'any';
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
};

// Profile Section Status Request
export type ProfileSectionStatusRequest = {
    section: 'educationDetails' | 'workingDetails' | 'certificateDetails' | 'additionalDetails';
    isCompleted: boolean;
};










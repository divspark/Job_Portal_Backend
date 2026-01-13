// Stage 1: Basic Information (before dashboard)
export interface RefereeStage1Request {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    phoneNumber: string;
    profileImage?: string;
}

// Stage 2: Professional Background (after dashboard)
export interface RefereeStage2Request {
    currentCompany: string;
    currentDesignation: string;
    totalExperience: number;
    industryExperience: string[];
    functionalAreas: string[];
    expertiseAreas: string[];
}

// Stage 3: Referee Details (after dashboard)
export interface RefereeStage3Request {
    refereeType: 'internal' | 'external' | 'consultant';
    organizationAffiliation: string;
    referenceCapacity: string;
    specializations: string[];
    availabilityHours: string;
    preferredCommunicationMode: string[];
}

// Login request
export interface RefereeLoginRequest {
    email: string;
    password: string;
}

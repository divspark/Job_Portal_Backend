export type RefereeModelType<T> = T & {
    // Stage 1: Basic Information
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    phoneNumber: string;
    profileImage?: string;

    // Stage 2: Professional Background
    currentCompany?: string;
    currentDesignation?: string;
    totalExperience?: number;
    industryExperience?: string[];
    functionalAreas?: string[];
    expertiseAreas?: string[];

    // Stage 3: Referee Details
    refereeType?: 'internal' | 'external' | 'consultant';
    organizationAffiliation?: string;
    referenceCapacity?: string;
    specializations?: string[];
    availabilityHours?: string;
    preferredCommunicationMode?: string[];

    // Progress tracking
    signupProgress: number;
    completedStages: number[];
    currentStage: number;

    // System fields
    token?: string;
    isVerified: boolean;
    status: 'active' | 'inactive' | 'pending';
    comparePassword?(candidatePassword: string): boolean;
};

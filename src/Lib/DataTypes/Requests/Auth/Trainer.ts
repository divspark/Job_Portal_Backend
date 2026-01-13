// Stage 1: Basic Information (before dashboard) - Can include all stages
export interface TrainerStage1Request {
    fullName: string;
    email: string;
    password: string;
    phone: {
        countryCode: string;
        number: string;
    };
    profilePicture?: string;
    // Optional KYC fields
    panDetails?: {
        number?: string;
        image?: string;
    };
    aadharDetails?: {
        number?: string;
        image?: string;
    };
    bankDetails?: {
        accountNumber?: string;
        accountHolderName?: string;
        bankName?: string;
        branchName?: string; // ✅ Added
        ifscCode?: string;
        accountType?: string;
    };
    cancelChequeOrPassbookImage?: string;
    // Optional address fields
    currentAddress?: {
        address?: string;
        city?: string;
        pincode?: string;
        state?: string;
    };
    permanentAddress?: {
        address?: string;
        city?: string;
        pincode?: string;
        state?: string;
    };
    // Optional professional fields
    resume?: string;
}

// Stage 2: KYC Information (after dashboard)
export interface TrainerStage2Request {
    panCardNumber: string;
    panCardImage: string;
    aadharNumber: string;
    aadharImage: string;
    bankAccountNumber: string;
    bankIFSCCode: string;
    cancelledChequeImage: string;
}

// Stage 3: Address Information (after dashboard)
export interface TrainerStage3Request {
    permanentAddress: string;
    currentAddress: string;
}

// Stage 4: Professional Information (after dashboard)
export interface TrainerStage4Request {
    resume: string;
    latestQualification: string;
    qualificationDocuments: string[];
    expertiseAreas: string[];
    customExpertiseAreas?: string[];
    totalYearsExperience: number;
    expertiseLevel: string[];
    industryExperience: string[];
    languagesFluent: string[];
    certifications?: string[];
}

// Stage 5: Training Portfolio (after dashboard)
export interface TrainerStage5Request {
    gigTrainingReason?: string;
    avgMonthlySessions?: string | number;
    opportunitySource?: string;
    opportunitySourceOther?: string;
    fatherName?: string;
    motherName?: string;
    testimonials?: Array<{
        name?: string;
        contactNo?: string;
        organization?: string;
        designation?: string;
    }>;
    hasMedicalProblem?: boolean | string;
    professionalAchievements?: string;
    trainingPictures?: string[];
}

// Login request
export interface TrainerLoginRequest {
    email: string;
    password: string;
}

// Progress tracking
export interface TrainerProgressRequest {
    stage: number;
    data:
        | TrainerStage1Request
        | TrainerStage2Request
        | TrainerStage3Request
        | TrainerStage4Request
        | TrainerStage5Request;
}

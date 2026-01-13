import mongoose from 'mongoose';

export type TrainerModelType<T> = T & {
    // Stage 1: Basic Information
    name: string;
    email: string;
    password: string;
    phoneNumber: string;
    profileImage?: string;
    
    // Personal Information
    aboutMe?: string;
    dob?: Date;
    gender?: 'male' | 'female' | 'other';
    maritalStatus?: 'single' | 'married' | 'divorced' | 'widowed';
    fatherName?: string;
    motherName?: string;
    hasMedicalProblem?: boolean;
    medicalProblemDetails?: string;

    // Stage 2: KYC Information
    panCardNumber?: string;
    panCardImage?: string;
    aadharNumber?: string;
    aadharImage?: string;
    bankAccountNumber?: string;
    bankIFSCCode?: string;
    bankName?: string;
    accountHolderName?: string;
    branchName?: string;
    cancelledChequeImage?: string;

    // Stage 2: Education Information (from frontend)
    education?: Array<{
        degree: string;
        institution: string;
        studyType?: string;
        startDate: string;
        endDate: string;
        document?: string;
        fieldOfStudy: string;
    }>;

    // Stage 3: Address Information
    permanentAddress?: string;
    currentAddress?: string;

    // Stage 3: Working/Experience Information (from frontend)
    WorkingDetails?: {
        companyName: string;
        designation: string;
        startDate: string;
        endDate: string;
    };
    totalMonthsExperience?: number;
    linkedin?: string;
    relievingLetter?: string;

    // Stage 4: Certificates (from frontend)
    certificates?: Array<{
        title: string;
        organisation: string;
        issueDate: string;
        expiryDate?: string;
    }>;

    // Stage 4: Professional Information
    resume?: string;
    latestQualification?: string;
    qualificationDocuments?: string[];
    expertiseAreas?: mongoose.Types.ObjectId[];
    customExpertiseAreas?: string[];
    totalYearsExperience?: number;
    expertiseLevel?: string[];
    industryExperience?: string[];
    languagesFluent?: string[];
    certifications?: string[];
    
    // Additional Professional Fields
    professionalAchievements?: string;
    
    // Training-specific fields
    whyProceedWithGigTraining?: string;
    averageMonthlySessions?: number;
    howDidYouKnowAboutOpportunity?: string;
    gigTrainingReason?: string;
    avgMonthlySessions?: string | number;
    opportunitySource?: string;
    opportunitySourceOther?: string;
    
    // Testimonials and Training Images
    testimonials?: Array<{
        clientName?: string;
        clientContactNo?: string;
        clientDesignation?: string;
        clientCompany?: string;
        testimonialText?: string;
        rating?: number;
        date?: Date;
        name?: string;
        contactNo?: string;
        organization?: string;
        designation?: string;
    }>;
    trainingImages?: string[];
    trainingPictures?: string[];

    // Progress tracking
    signupProgress: number;
    completedStages: number[];
    currentStage: number;

    // System fields
    token?: string;
    isVerified: boolean;
    status: 'active' | 'inactive' | 'blocked' | 'pending';
    comparePassword?(candidatePassword: string): boolean;
};

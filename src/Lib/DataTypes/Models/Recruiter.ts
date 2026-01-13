import mongoose from 'mongoose';

// Address type for reuse
export type AddressType = {
    address: string;
    city: string;
    pincode: string;
};

// Phone type
export type PhoneType = {
    number: string;
    countryCode: string;
};

// Experience entry type
export type ExperienceType = {
    position: string;
    employmentType: string;
    startYear: number;
};

// Reference type
export type ReferenceType = {
    name: string;
    contactNo: string;
    organization: string;
    designation: string;
};

// Job source type
export type JobSourceType = 'Social Media' | 'Friends' | 'Job portal' | 'Colleagues' | 'Other';

// Bank details type
export type BankDetailsType = {
    accountNumber: string;
    accountHolderName: string;
    bankName: string;
    ifscCode: string;
    accountType: string;
};

export type PanDetailsType = {
    number: string;
    image: string;
};

export type AadharDetailsType = {
    number: string;
    image: string;
};

// KYC details type
export type KycDetailsType = {
    panDetails: PanDetailsType;
    aadharDetails: AadharDetailsType;
    bankDetails: BankDetailsType;
    cancelChequeOrPassbookImage: string;
};

// Main Recruiter model type
export type RecruiterModelType<T> = T & {
    user: mongoose.Types.ObjectId;
    recruiterId: string;
    phone: PhoneType;
    currentAddress: AddressType;
    permanentAddress: AddressType;
    resume?: string; // URL to resume
    sectorSpecialization?: mongoose.Types.ObjectId[];
    totalExperience?: number;
    experienceLevel?: 'frontline' | 'mid level' | 'senior';
    lastOrganization?: ExperienceType;
    about?: string;
    relievingLetter?: string;
    linkedinProfile?: string;
    latestQualification?: string;
    joinReason?: string;
    monthlyClosures?: number;
    jobSource?: JobSourceType;
    fatherName?: string;
    motherName?: string;
    references?: ReferenceType[];
    hasMedicalProblem?: boolean;
    medicalProblemDetails?: string;
    kycDetails?: KycDetailsType;
    isVerified: boolean;
    otherSectorSpecification?: string;
    otherJobSourceSpecification?: string;

    // Progress tracking for multi-stage signup
    signupProgress: number;
    completedStages: number[];
    currentStage: number;

    // System fields
    status: 'active' | 'inactive' | 'blocked' | 'pending';
};

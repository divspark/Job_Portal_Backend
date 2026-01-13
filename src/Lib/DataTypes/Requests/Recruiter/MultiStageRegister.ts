import { AddressType, PhoneType, ExperienceType, ReferenceType, JobSourceType, KycDetailsType } from '../../../DataTypes/Models/Recruiter';

// Stage 1: Basic Information (before dashboard)
export interface RecruiterStage1Request {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    profileImage?: string;
}

// Stage 2: Contact & Address (before dashboard)
export interface RecruiterStage2Request {
    phone: PhoneType;
    currentAddress: AddressType;
    permanentAddress: AddressType;
}

// Stage 3: Professional Background (after dashboard)
export interface RecruiterStage3Request {
    resume: string;
    totalExperience: number;
    experienceLevel: string[];
    lastOrganization: ExperienceType;
    linkedinProfile?: string;
    latestQualification: string;
}

// Stage 4: Specialization & Preferences (after dashboard)
export interface RecruiterStage4Request {
    sectorSpecialization: string[];
    otherSectorSpecification?: string;
    about: string;
    joinReason: string;
    monthlyClosures: number;
    jobSource: JobSourceType;
    otherJobSourceSpecification?: string;
}

// Stage 5: KYC Information (after dashboard)
export interface RecruiterStage5Request {
    kycDetails: KycDetailsType;
    relievingLetter?: string;
}

// Stage 6: Personal & References (after dashboard)
export interface RecruiterStage6Request {
    fatherName: string;
    motherName: string;
    references: ReferenceType[];
    hasMedicalProblem: boolean;
    medicalProblemDetails?: string;
}

// Login request
export interface RecruiterLoginRequest {
    email: string;
    password: string;
}

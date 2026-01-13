import { Document } from 'mongoose';
import type {
    AadharDetailsType,
    PanDetailsType,
    BankDetailsType,
    ExperienceType,
    ReferenceType
} from '../../Models/Recruiter';
import type { JobSourceType } from '../../Models/Recruiter';

export type RecruiterAddProfileResponse = {
    sectorSpecialization: {
        _id: string;
        name: string;
    }; // Array of sector IDs
    otherSectorSpecification?: string; // Only required if "Other" is selected
    totalExperience: number;
    experienceLevel: 'frontline' | 'mid level' | 'senior';
    lastOrganization: ExperienceType;
    about: string;
    relievingLetter: string; // URL to relieving letter
    linkedinProfile: string; // LinkedIn profile URL
    latestQualification: string; // URL to qualification Document
    joinReason: string;
    monthlyClosures: number; // Average monthly closures
    jobSource: JobSourceType; // How they learned about the job
    fatherName: string;
    motherName: string;
    references: ReferenceType[]; // Array of references
    hasMedicalProblem: boolean;
    medicalProblemDetails?: string; // Required if hasMedicalProblem is true
    otherJobSourceSpecification?: string;
};

export type RecruiterAddKycInfoResponse = {
    panDetails: PanDetailsType;
    aadharDetails: AadharDetailsType;
    bankDetails: BankDetailsType;
    cancelChequeOrPassbookImage: string;
};

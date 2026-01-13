import { DropdownValue } from "./Dropdown";

export interface JobSeekerModelType {
    name: string;
    profilePicture?: string;
    dob?: Date;
    phone: {
        number: string;
        countryCode: string;
    };
    email: string;
    password: string;
    about?: string;
    summary?: string; // ✅ Added for recruiter-created profiles
    currentAddress: {
        address: string;
        city: string;
        pincode: string;
    };
    permanentAddress: {
        address: string;
        city: string;
        pincode: string;
    };
    gender?: 'male' | 'female' | 'other';
    currentWorkingStatus?: 'working' | 'not-working' | 'serving-notice-period';
    noticePeriod?: number;
    resume?: string;
    education: Array<{
        degree: string;
        institution: string;
        studyType: string;
        startDate: string;
        endDate?: string;
    }>;
    experienceDetails: Array<{
        companyName: string;
        employmentType: string;
        startDate: string;
        endDate?: string;
        currentlyWorking?: boolean;
    }>;
    sectorPreference?: Array<any>;
    
    totalExperience?: number;
    totalExperienceInMonth?: number;

    currentSalary?: number;
    expectedSalary?: number;
    skills?: any[];
    roleLookingFor?: string;
    currentIndustry?: string;
    areaOfExpertise?: string;
    functionalArea?: string;
    preferredLocation?: string;
    ctc?: number;
    expectedCtc?: number;
    certifications?: Array<{
        name: string;
        organization: string;
        issueDate: Date;
        expiryDate?: Date;
    }>;
    maritalStatus?: 'single' | 'married' | 'divorced' | 'widowed';
    handelTeams?: boolean;
    handelTeamExperience?: number;
    willingToWork6Days?: boolean;
    willingToRelocate?: boolean;
    relocationPreference?: string;
    joinInStartup?: boolean;
    isDifferentlyAbled?: boolean;
    hasMedicalProblem?: boolean;
    medicalProblemDetails?: string;
    willingToTravel?: boolean;
    // Progress tracking for multi-stage signup
    signupProgress: number;
    completedStages: number[];
    currentStage: number;

    // System fields
    token?: string;
    isVerified: boolean;
    addedBy?: string;
    languages?: Array<{
        language: string;
    }>;
    status: 'active' | 'inactive' | 'blocked' | 'pending';
    comparePassword?(candidatePassword: string): boolean;
}
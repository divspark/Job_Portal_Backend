import mongoose from 'mongoose';

// Approval status type
export type ApprovalStatus = 'pending' | 'approved' | 'rejected' | 'hold' | 'blocked';

// Approval type
export type ApprovalType = 'corporate' | 'recruiter' | 'trainer' | 'jobseeker' | 'job' | 'training';

// Base approval model type
export interface ApprovalModelType {
    _id: mongoose.Types.ObjectId;
    type: ApprovalType;
    status: ApprovalStatus;
    applicantId: mongoose.Types.ObjectId;
    applicantType: string;
    data: any;
    originalData?: any;
    submittedAt: Date;
    reviewedAt?: Date;
    reviewedBy?: mongoose.Types.ObjectId;
    reviewerNotes?: string;
    rejectionReason?: string;
    version: number;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
    
    // Methods
    updateStatus?(status: ApprovalStatus, reviewedBy: mongoose.Types.ObjectId, notes?: string, rejectionReason?: string): void;
    updateData?(newData: any): void;
}

// Corporate approval data type
export interface CorporateApprovalData {
    companyName: string;
    email: string;
    phoneNumber: string;
    website?: string;
    industry: string;
    companySize: string;
    address: {
        street: string;
        city: string;
        state: string;
        country: string;
        zipCode: string;
    };
    description: string;
    logo?: string;
    documents?: string[];
    contactPerson: {
        firstName: string;
        lastName: string;
        position: string;
        email: string;
        phone: string;
    };
    businessRegistrationNumber?: string;
    taxId?: string;
    isVerified?: boolean;
}

// Recruiter approval data type
export interface RecruiterApprovalData {
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber: string;
    profileImage?: string;
    currentAddress: string;
    permanentAddress: string;
    resume?: string;
    yearsOfExperience: number;
    currentCompany?: string;
    currentPosition?: string;
    specialization: string[];
    about: string;
    linkedinProfile?: string;
    portfolio?: string;
    certifications?: string[];
    skills: string[];
    education: Array<{
        degree: string;
        institution: string;
        startDate: string;
        endDate: string;
        currentlyStudying: boolean;
    }>;
    experience: Array<{
        companyName: string;
        position: string;
        startDate: string;
        endDate: string;
        currentlyWorking: boolean;
        description: string;
    }>;
    isVerified?: boolean;
}

// JobSeeker approval data type
export interface JobSeekerApprovalData {
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber: string;
    profilePicture?: string;
    currentAddress: string;
    permanentAddress: string;
    about: string;
    skills: string[];
    experience: Array<{
        companyName: string;
        position: string;
        employmentType: 'full-time' | 'part-time' | 'contract' | 'internship';
        startDate: string;
        endDate: string;
        currentlyWorking: boolean;
        description: string;
    }>;
    education: Array<{
        degree: string;
        institution: string;
        studyType: 'full-time' | 'part-time' | 'online';
        startDate: string;
        endDate: string;
        currentlyStudying: boolean;
    }>;
    certifications: Array<{
        name: string;
        organization: string;
        issueDate: string;
        expiryDate?: string;
        credentialId?: string;
    }>;
    resume?: string;
    linkedinProfile?: string;
    portfolio?: string;
    isVerified?: boolean;
}

// Trainer approval data type
export interface TrainerApprovalData {
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber: string;
    profileImage?: string;
    currentAddress: string;
    permanentAddress: string;
    resume?: string;
    latestQualification: string;
    qualificationDocuments?: string[];
    yearsOfExperience: number;
    specialization: string[];
    about: string;
    linkedinProfile?: string;
    portfolio?: string;
    certifications: Array<{
        name: string;
        organization: string;
        issueDate: string;
        expiryDate?: string;
        credentialId?: string;
    }>;
    skills: string[];
    education: Array<{
        degree: string;
        institution: string;
        startDate: string;
        endDate: string;
        currentlyStudying: boolean;
    }>;
    experience: Array<{
        companyName: string;
        position: string;
        startDate: string;
        endDate: string;
        currentlyWorking: boolean;
        description: string;
    }>;
    isVerified?: boolean;
}

// Job approval data type
export interface JobApprovalData {
    title: string;
    description: string;
    requirements: string[];
    responsibilities: string[];
    location: string;
    employmentType: 'full-time' | 'part-time' | 'contract' | 'internship';
    experienceLevel: 'entry' | 'mid' | 'senior' | 'executive';
    salaryRange?: {
        min: number;
        max: number;
        currency: string;
    };
    benefits: string[];
    skills: string[];
    category: string;
    postedBy: mongoose.Types.ObjectId;
    companyId: mongoose.Types.ObjectId;
    applicationDeadline?: Date;
    isRemote: boolean;
    isActive?: boolean;
    isVerified?: boolean;
}

// Training approval data type
export interface TrainingApprovalData {
    title: string;
    description: string;
    objectives: string[];
    prerequisites: string[];
    duration: number; // in hours
    maxParticipants: number;
    price: number;
    currency: string;
    category: string;
    level: 'beginner' | 'intermediate' | 'advanced';
    format: 'online' | 'offline' | 'hybrid';
    location?: string;
    startDate: Date;
    endDate: Date;
    instructorId: mongoose.Types.ObjectId;
    curriculum: Array<{
        module: string;
        topics: string[];
        duration: number;
    }>;
    materials: string[];
    certification?: {
        name: string;
        description: string;
        requirements: string[];
    };
    isActive?: boolean;
    isVerified?: boolean;
}

// Union type for all approval data types
export type ApprovalData = 
    | CorporateApprovalData 
    | RecruiterApprovalData 
    | TrainerApprovalData 
    | JobSeekerApprovalData
    | JobApprovalData 
    | TrainingApprovalData;

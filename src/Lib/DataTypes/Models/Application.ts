import mongoose from 'mongoose';

// Job Application status type
export type JobApplicationStatus = 
    | 'pending'
    | 'approved'
    | 'rejected'
    | 'hold'
    | 'shortlisted'
    | 'interview_scheduled'
    | 'interview_completed'
    | 'offered'
    | 'accepted'
    | 'declined';

// Training Application status type
export type TrainingApplicationStatus = 
    | 'pending'
    | 'approved'
    | 'rejected'
    | 'hold'
    | 'shortlisted'
    | 'enrolled'
    | 'completed'
    | 'dropped';

// Application source type
export type ApplicationSource = 'direct' | 'recruiter';

// Review stage type
export type ReviewStage = 'admin_review' | 'corporate_review' | 'final_decision';

// Base job application model type
export interface JobApplicationModelType {
    _id: mongoose.Types.ObjectId;
    jobId: mongoose.Types.ObjectId;
    applicantId: mongoose.Types.ObjectId;
    applicantType: 'jobseeker';
    
    // Application details
    coverLetter?: string;
    resume?: string;
    portfolio?: string;
    expectedSalary?: number;
    salaryCurrency?: string;
    availabilityDate?: Date;
    noticePeriod?: number;
    
    // Application source and metadata
    source: ApplicationSource;
    appliedBy?: mongoose.Types.ObjectId;
    applicationDate: Date;
    
    // Status tracking
    status: JobApplicationStatus;
    statusHistory: Array<{
        status: JobApplicationStatus;
        changedAt: Date;
        changedBy: mongoose.Types.ObjectId;
        notes?: string;
        stage: ReviewStage;
    }>;
    
    // Admin review
    adminReview?: {
        reviewedBy: mongoose.Types.ObjectId;
        reviewedAt: Date;
        status: JobApplicationStatus;
        notes?: string;
        feedback?: string;
    };
    
    // Corporate review
    corporateReview?: {
        reviewedBy: mongoose.Types.ObjectId;
        reviewedAt: Date;
        status: JobApplicationStatus;
        notes?: string;
        feedback?: string;
        interviewDate?: Date;
        interviewLocation?: string;
        interviewType?: 'online' | 'offline' | 'phone';
    };
    
    // Additional fields
    isActive: boolean;
    isArchived: boolean;
    createdAt: Date;
    updatedAt: Date;
    
    // Methods
    updateStatus?(newStatus: JobApplicationStatus, changedBy: mongoose.Types.ObjectId, stage: ReviewStage, notes?: string): void;
}

// Base training application model type
export interface TrainingApplicationModelType {
    _id: mongoose.Types.ObjectId;
    trainingId: mongoose.Types.ObjectId;
    applicantId: mongoose.Types.ObjectId;
    applicantType: 'trainer';
    
    // Application details
    motivationLetter?: string;
    resume?: string;
    portfolio?: string;
    teachingExperience?: number;
    relevantExperience?: number;
    availabilityDate?: Date;
    
    // Application metadata
    applicationDate: Date;
    
    // Status tracking
    status: TrainingApplicationStatus;
    statusHistory: Array<{
        status: TrainingApplicationStatus;
        changedAt: Date;
        changedBy: mongoose.Types.ObjectId;
        notes?: string;
        stage: ReviewStage;
    }>;
    
    // Admin review
    adminReview?: {
        reviewedBy: mongoose.Types.ObjectId;
        reviewedAt: Date;
        status: TrainingApplicationStatus;
        notes?: string;
        feedback?: string;
    };
    
    // Corporate review
    corporateReview?: {
        reviewedBy: mongoose.Types.ObjectId;
        reviewedAt: Date;
        status: TrainingApplicationStatus;
        notes?: string;
        feedback?: string;
        interviewDate?: Date;
        interviewLocation?: string;
        interviewType?: 'online' | 'offline' | 'phone';
    };
    
    // Training-specific fields
    trainingDetails?: {
        startDate?: Date;
        endDate?: Date;
        progress?: number;
        completionDate?: Date;
        certificateIssued?: boolean;
        certificateUrl?: string;
    };
    
    // Additional fields
    isActive: boolean;
    isArchived: boolean;
    createdAt: Date;
    updatedAt: Date;
    
    // Methods
    updateStatus?(newStatus: TrainingApplicationStatus, changedBy: mongoose.Types.ObjectId, stage: ReviewStage, notes?: string): void;
}

// Job application request data type
export interface JobApplicationData {
    jobId: mongoose.Types.ObjectId;
    applicantId: mongoose.Types.ObjectId;
    coverLetter?: string;
    resume?: string;
    portfolio?: string;
    expectedSalary?: number;
    salaryCurrency?: string;
    availabilityDate?: Date;
    noticePeriod?: number;
    source?: ApplicationSource;
    appliedBy?: mongoose.Types.ObjectId; // Recruiter ID if applied by recruiter
}

// Training application request data type
export interface TrainingApplicationData {
    trainingId: mongoose.Types.ObjectId;
    applicantId: mongoose.Types.ObjectId;
    motivationLetter?: string;
    resume?: string;
    portfolio?: string;
    teachingExperience?: number;
    relevantExperience?: number;
    availabilityDate?: Date;
}

// Bulk application request data type (for recruiters applying for multiple candidates)
export interface BulkJobApplicationData {
    jobId: mongoose.Types.ObjectId;
    applicantIds: mongoose.Types.ObjectId[];
    appliedBy: mongoose.Types.ObjectId; // Recruiter ID
    coverLetter?: string;
    resume?: string;
    portfolio?: string;
    expectedSalary?: number;
    salaryCurrency?: string;
    availabilityDate?: Date;
    noticePeriod?: number;
}

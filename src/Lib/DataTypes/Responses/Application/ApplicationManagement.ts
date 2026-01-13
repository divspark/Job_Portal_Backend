import { JobApplicationStatus, TrainingApplicationStatus, ReviewStage } from '../../../DataTypes/Models/Application';
import mongoose from 'mongoose';

// Base job application response
export interface JobApplicationBaseResponse {
    _id: string;
    jobId: string;
    applicantId: string;
    applicantType: 'jobseeker';
    
    // Application details
    coverLetter?: string;
    resume?: string;
    portfolio?: string;
    expectedSalary?: number;
    salaryCurrency?: string;
    availabilityDate?: string;
    noticePeriod?: number;
    
    // Application source and metadata
    source: 'direct' | 'recruiter';
    appliedBy?: string;
    applicationDate: string;
    
    // Status tracking
    status: JobApplicationStatus;
    statusHistory: Array<{
        status: JobApplicationStatus;
        changedAt: string;
        changedBy: string;
        notes?: string;
        stage: ReviewStage;
    }>;
    
    // Admin review
    adminReview?: {
        reviewedBy: string;
        reviewedAt: string;
        status: JobApplicationStatus;
        notes?: string;
        feedback?: string;
    };
    
    // Corporate review
    corporateReview?: {
        reviewedBy: string;
        reviewedAt: string;
        status: JobApplicationStatus;
        notes?: string;
        feedback?: string;
        interviewDate?: string;
        interviewLocation?: string;
        interviewType?: 'online' | 'offline' | 'phone';
    };
    
    // Additional fields
    isActive: boolean;
    isArchived: boolean;
    createdAt: string;
    updatedAt: string;
}

// Base training application response
export interface TrainingApplicationBaseResponse {
    _id: string;
    trainingId: string;
    applicantId: string;
    applicantType: 'trainer';
    
    // Application details
    motivationLetter?: string;
    resume?: string;
    portfolio?: string;
    teachingExperience?: number;
    relevantExperience?: number;
    availabilityDate?: string;
    
    // Application metadata
    applicationDate: string;
    
    // Status tracking
    status: TrainingApplicationStatus;
    statusHistory: Array<{
        status: TrainingApplicationStatus;
        changedAt: string;
        changedBy: string;
        notes?: string;
        stage: ReviewStage;
    }>;
    
    // Admin review
    adminReview?: {
        reviewedBy: string;
        reviewedAt: string;
        status: TrainingApplicationStatus;
        notes?: string;
        feedback?: string;
    };
    
    // Corporate review
    corporateReview?: {
        reviewedBy: string;
        reviewedAt: string;
        status: TrainingApplicationStatus;
        notes?: string;
        feedback?: string;
        interviewDate?: string;
        interviewLocation?: string;
        interviewType?: 'online' | 'offline' | 'phone';
    };
    
    // Training-specific fields
    trainingDetails?: {
        startDate?: string;
        endDate?: string;
        progress?: number;
        completionDate?: string;
        certificateIssued?: boolean;
        certificateUrl?: string;
    };
    
    // Additional fields
    isActive: boolean;
    isArchived: boolean;
    createdAt: string;
    updatedAt: string;
}

// Apply for job response
export interface ApplyForJobResponse {
    application: JobApplicationBaseResponse;
    message: string;
}

// Apply for training response
export interface ApplyForTrainingResponse {
    application: TrainingApplicationBaseResponse;
    message: string;
}

// Bulk apply response
export interface BulkApplyResponse {
    successful: number;
    failed: number;
    results: Array<{
        applicantId: string;
        success: boolean;
        message: string;
        applicationId?: string;
    }>;
    message: string;
}

// Application list response
export interface ApplicationListResponse {
    applications: (JobApplicationBaseResponse | TrainingApplicationBaseResponse)[];
    pagination: {
        currentPage: number;
        totalPages: number;
        totalApplications: number;
        hasNextPage: boolean;
        hasPrevPage: boolean;
    };
    filters: {
        jobId?: string;
        trainingId?: string;
        applicantId?: string;
        status?: JobApplicationStatus | TrainingApplicationStatus;
        source?: 'direct' | 'recruiter';
        stage?: ReviewStage;
        search?: string;
    };
}

// Application details response (with applicant and job/training info)
export interface ApplicationDetailsResponse extends JobApplicationBaseResponse {
    applicant: {
        _id: string;
        name: string;
        email: string;
        phoneNumber?: string;
        skills?: string[];
        experience?: any[];
        education?: any[];
    };
    job: {
        _id: string;
        title: string;
        companyName: string;
        location: string;
        employmentType: string;
        salaryRange?: {
            min: number;
            max: number;
            currency: string;
        };
    };
    recruiter?: {
        _id: string;
        firstName: string;
        lastName: string;
        email: string;
    };
}

// Training application details response
export interface TrainingApplicationDetailsResponse extends TrainingApplicationBaseResponse {
    applicant: {
        _id: string;
        name: string;
        email: string;
        phoneNumber?: string;
        skills?: string[];
        experience?: any[];
        education?: any[];
    };
    training: {
        _id: string;
        title: string;
        description: string;
        duration: number;
        price: number;
        currency: string;
        category: string;
        level: string;
        format: string;
    };
}

// Update application status response
export interface UpdateApplicationStatusResponse {
    application: JobApplicationBaseResponse | TrainingApplicationBaseResponse;
    message: string;
    action: string;
}

// Bulk status update response
export interface BulkStatusUpdateResponse {
    successful: number;
    failed: number;
    results: Array<{
        applicationId: string;
        success: boolean;
        message: string;
    }>;
    message: string;
}

// Application statistics response
export interface ApplicationStatsResponse {
    totalApplications: number;
    pendingApplications: number;
    approvedApplications: number;
    rejectedApplications: number;
    holdApplications: number;
    statusDistribution: Array<{
        status: JobApplicationStatus | TrainingApplicationStatus;
        count: number;
        percentage: number;
    }>;
    sourceDistribution: Array<{
        source: 'direct' | 'recruiter';
        count: number;
        percentage: number;
    }>;
    recentApplications: (JobApplicationBaseResponse | TrainingApplicationBaseResponse)[];
    weeklyStats: Array<{
        week: string;
        applications: number;
        approved: number;
        rejected: number;
    }>;
    monthlyStats: Array<{
        month: string;
        applications: number;
        approved: number;
        rejected: number;
    }>;
}

// Application dashboard response
export interface ApplicationDashboardResponse {
    stats: ApplicationStatsResponse;
    recentApplications: (JobApplicationBaseResponse | TrainingApplicationBaseResponse)[];
    pendingByJob: Array<{
        jobId: string;
        jobTitle: string;
        count: number;
        oldestApplication: string;
    }>;
    pendingByTraining: Array<{
        trainingId: string;
        trainingTitle: string;
        count: number;
        oldestApplication: string;
    }>;
    reviewerActivity: Array<{
        reviewerId: string;
        reviewerName: string;
        applicationsReviewed: number;
        lastActivity: string;
    }>;
}

// Application export response
export interface ApplicationExportResponse {
    downloadUrl: string;
    fileName: string;
    format: string;
    recordCount: number;
    generatedAt: string;
    expiresAt: string;
}

// Interview scheduling response
export interface ScheduleInterviewResponse {
    application: JobApplicationBaseResponse | TrainingApplicationBaseResponse;
    interviewDetails: {
        interviewDate: string;
        interviewLocation?: string;
        interviewType: 'online' | 'offline' | 'phone';
        notes?: string;
    };
    message: string;
}

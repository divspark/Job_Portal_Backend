import { JobApplicationStatus, TrainingApplicationStatus, ReviewStage } from '../../../DataTypes/Models/Application';
import mongoose from 'mongoose';

// Apply for job request
export interface ApplyForJobRequest {
    jobId: mongoose.Types.ObjectId;
    coverLetter?: string;
    resume?: string;
    portfolio?: string;
    expectedSalary?: number;
    salaryCurrency?: string;
    availabilityDate?: Date;
    noticePeriod?: number;
}

// Apply for training request
export interface ApplyForTrainingRequest {
    trainingId: mongoose.Types.ObjectId;
    motivationLetter?: string;
    resume?: string;
    portfolio?: string;
    teachingExperience?: number;
    relevantExperience?: number;
    availabilityDate?: Date;
}

// Recruiter apply for job on behalf of jobseeker
export interface RecruiterApplyForJobRequest {
    jobId: mongoose.Types.ObjectId;
    applicantId: mongoose.Types.ObjectId;
    coverLetter?: string;
    resume?: string;
    portfolio?: string;
    expectedSalary?: number;
    salaryCurrency?: string;
    availabilityDate?: Date;
    noticePeriod?: number;
}

// Recruiter bulk apply for job (multiple candidates)
export interface RecruiterBulkApplyForJobRequest {
    jobId: mongoose.Types.ObjectId;
    applicantIds: mongoose.Types.ObjectId[];
    coverLetter?: string;
    resume?: string;
    portfolio?: string;
    expectedSalary?: number;
    salaryCurrency?: string;
    availabilityDate?: Date;
    noticePeriod?: number;
}

// Update application status request
export interface UpdateApplicationStatusRequest {
    status: JobApplicationStatus | TrainingApplicationStatus;
    notes?: string;
    feedback?: string;
    stage: ReviewStage;
}

// Interview scheduling request
export interface ScheduleInterviewRequest {
    interviewDate: Date;
    interviewLocation?: string;
    interviewType: 'online' | 'offline' | 'phone';
    notes?: string;
}

// Application list query request
export interface ApplicationListRequest {
    page?: number;
    limit?: number;
    jobId?: mongoose.Types.ObjectId;
    trainingId?: mongoose.Types.ObjectId;
    applicantId?: mongoose.Types.ObjectId;
    status?: JobApplicationStatus | TrainingApplicationStatus;
    source?: 'direct' | 'recruiter';
    stage?: ReviewStage;
    search?: string;
    sortBy?: 'applicationDate' | 'status' | 'expectedSalary' | 'teachingExperience';
    sortOrder?: 'asc' | 'desc';
    dateFrom?: string;
    dateTo?: string;
    isCorporateApproved?: string | boolean;
    corporateReviewStatus?: 'all' | 'approved' | 'rejected' | 'hold' | 'pending' | string;
}

// Bulk status update request
export interface BulkStatusUpdateRequest {
    applicationIds: mongoose.Types.ObjectId[];
    status: JobApplicationStatus | TrainingApplicationStatus;
    notes?: string;
    stage: ReviewStage;
}

// Application statistics request
export interface ApplicationStatsRequest {
    jobId?: mongoose.Types.ObjectId;
    trainingId?: mongoose.Types.ObjectId;
    dateFrom?: string;
    dateTo?: string;
}

// Application export request
export interface ApplicationExportRequest {
    jobId?: mongoose.Types.ObjectId;
    trainingId?: mongoose.Types.ObjectId;
    status?: JobApplicationStatus | TrainingApplicationStatus;
    format: 'csv' | 'excel' | 'pdf';
    dateFrom?: string;
    dateTo?: string;
}

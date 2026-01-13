export type JobApplicationResponse = {
    applicationId: string;
    jobId: string;
    jobTitle: string;
    corporateName: string;
    applicationStatus: string;
    appliedAt: string;
    lastStatusUpdateAt: string;
    coverLetter?: string;
    expectedSalary?: number;
    availableFrom?: string;
    noticePeriod: number;
    interviewScheduledAt?: string;
    interviewLocation?: string;
    interviewMode?: string;
    interviewNotes?: string;
    corporateFeedback?: string;
    jobSeekerFeedback?: string;
    corporateRating?: number;
    jobSeekerRating?: number;
    additionalDocuments?: {
        name: string;
        url: string;
        uploadedAt: string;
    }[];
    communicationHistory?: {
        type: string;
        message: string;
        sentBy: string;
        sentAt: string;
    }[];
};

export type JobApplicationListResponse = {
    applications: JobApplicationResponse[];
    totalCount: number;
    currentPage: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
};

export type ApplicationStatsResponse = {
    totalApplications: number;
    applicationsByStatus: {
        applied: number;
        'under-review': number;
        shortlisted: number;
        'interview-scheduled': number;
        interviewed: number;
        rejected: number;
        hired: number;
        withdrawn: number;
    };
    recentApplications: JobApplicationResponse[];
};



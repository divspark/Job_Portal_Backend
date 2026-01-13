export type TrainingApplicationResponse = {
    applicationId: string;
    trainingId: string;
    trainingTitle: string;
    corporateName: string;
    applicationStatus: string;
    appliedAt: string;
    lastStatusUpdateAt: string;
    proposedFee: number;
    proposedDuration: number;
    proposedSessionsPerWeek: number;
    proposedHoursPerSession: number;
    availableFrom: string;
    availableTo?: string;
    trainingProposal?: string;
    methodology?: string;
    materialsProvided: boolean;
    materialsDescription?: string;
    demoSessionScheduledAt?: string;
    demoSessionMode?: string;
    demoSessionLocation?: string;
    demoSessionNotes?: string;
    demoSessionFeedback?: string;
    corporateFeedback?: string;
    trainerFeedback?: string;
    corporateRating?: number;
    trainerRating?: number;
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

export type TrainingApplicationListResponse = {
    applications: TrainingApplicationResponse[];
    totalCount: number;
    currentPage: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
};

export type TrainingApplicationStatsResponse = {
    totalApplications: number;
    applicationsByStatus: {
        applied: number;
        'under-review': number;
        shortlisted: number;
        'demo-scheduled': number;
        'demo-completed': number;
        approved: number;
        rejected: number;
        withdrawn: number;
    };
    recentApplications: TrainingApplicationResponse[];
    totalProposedFee: number;
    averageProposedFee: number;
};










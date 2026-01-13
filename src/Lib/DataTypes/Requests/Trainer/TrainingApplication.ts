export type TrainingApplicationRequest = {
    trainingId: string;
    proposedFee: number;
    proposedDuration: number; // in days
    proposedSessionsPerWeek: number;
    proposedHoursPerSession: number;
    availableFrom: string; // ISO date string
    availableTo?: string; // ISO date string
    trainingProposal?: string;
    methodology?: string;
    materialsProvided?: boolean;
    materialsDescription?: string;
    additionalDocuments?: {
        name: string;
        url: string;
    }[];
};

export type UpdateTrainingApplicationStatusRequest = {
    applicationStatus: 'applied' | 'under-review' | 'shortlisted' | 'demo-scheduled' | 'demo-completed' | 'approved' | 'rejected' | 'withdrawn';
    demoSessionScheduledAt?: string; // ISO date string
    demoSessionMode?: 'online' | 'offline';
    demoSessionLocation?: string;
    demoSessionNotes?: string;
    demoSessionFeedback?: string;
    corporateFeedback?: string;
};

export type AddTrainingCommunicationRequest = {
    type: 'email' | 'sms' | 'call' | 'message' | 'status_update';
    message: string;
    sentBy: 'trainer' | 'corporate' | 'system';
};

export type RateTrainingApplicationRequest = {
    rating: number; // 1-5
    feedback?: string;
    ratedBy: 'trainer' | 'corporate';
};










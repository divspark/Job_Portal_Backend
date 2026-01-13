export type JobApplicationRequest = {
    jobId: string;
    coverLetter?: string;
    expectedSalary?: number;
    availableFrom?: string; // ISO date string
    noticePeriod?: number;
    additionalDocuments?: {
        name: string;
        url: string;
    }[];
};

export type UpdateApplicationStatusRequest = {
    applicationStatus: 'applied' | 'under-review' | 'shortlisted' | 'interview-scheduled' | 'interviewed' | 'rejected' | 'hired' | 'withdrawn';
    interviewScheduledAt?: string; // ISO date string
    interviewLocation?: string;
    interviewMode?: 'online' | 'offline' | 'phone';
    interviewNotes?: string;
    corporateFeedback?: string;
};

export type AddCommunicationRequest = {
    type: 'email' | 'sms' | 'call' | 'message' | 'status_update';
    message: string;
    sentBy: 'job-seeker' | 'corporate' | 'system';
};

export type RateApplicationRequest = {
    rating: number; // 1-5
    feedback?: string;
    ratedBy: 'job-seeker' | 'corporate';
};



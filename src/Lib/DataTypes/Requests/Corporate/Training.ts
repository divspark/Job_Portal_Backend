import { ObjectId } from 'mongoose';

export interface TrainingPostRequest {
    // Basic Details
    title?: string;
    description?: string;
    
    // Skills
    skills?: ObjectId[]; // Array of skill IDs
    trainingMode?: string;
    sessionFrequency?: string;
    totalDurationDays?: number;
    hoursPerDay?: number;
    minimumExperience?: string;
    subjectMatterExpertise?: string;
    
    // Additional Details
    qualificationsRequired?: string;
    certificationUpload?: string; // Optional file path
    sessionsExpected?: number;
    travelRequired?: boolean;
    languagesFluent?: string[];
    participantsPerBatch?: number;
    studyMaterialsProvided?: boolean;
    demoSessionBeforeConfirming?: boolean;
    recommendationsFromPastClients?: boolean;
}

export interface TrainingUpdateRequest extends Partial<TrainingPostRequest> {
    status?: 'active' | 'inactive' | 'closed';
}

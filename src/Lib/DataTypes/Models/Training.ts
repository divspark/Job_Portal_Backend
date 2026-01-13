import { Document, ObjectId } from 'mongoose';

export interface TrainingModelType extends Document {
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
    certificationUpload?: string; // File path for uploaded certification
    sessionsExpected?: number;
    travelRequired?: boolean;
    languagesFluent?: string[];
    participantsPerBatch?: number;
    studyMaterialsProvided?: boolean;
    demoSessionBeforeConfirming?: boolean;
    recommendationsFromPastClients?: boolean;
    
    // Location Details (for hybrid and in-person training)
    address?: string;
    city?: string;
    state?: string;
    pincode?: string;
    
    // System fields
    postedBy?: ObjectId; // Corporate/Recruiter who posted this training
    status?: 'pending' | 'active' | 'inactive' | 'closed' | 'blocked';
    createdAt?: Date;
    updatedAt?: Date;
}

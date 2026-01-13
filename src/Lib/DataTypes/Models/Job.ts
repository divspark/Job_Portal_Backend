import { Document, ObjectId } from 'mongoose';

export interface JobModelType extends Document {
    // Basic Details
    jobTitle: string;
    jobType: string;
    workingHours: string;
    workingDays: string;
    isSundayWorking: boolean;
    
    // Office Description
    officeLocation: string;
    city: string;
    state: string;
    pincode: string;
    modeOfWork: string;
    experienceLevel: string;
    genderPreference: 'Male' | 'Female' | 'Others';
    minimumEducation: string;
    
    // Other Details
    englishLevel: string;
    regionalLanguageRequired: boolean;
    preferredAgeRange: string;
    requiredSkills: ObjectId[];
    twoWheelerMandatory: boolean;
    
    // Job Description
    jobDescription: string;
    isWalkInInterview: boolean;
    
    // Walk-in Interview Details (required when isWalkInInterview is true)
    walkInDate?: Date;
    walkInTime?: string;
    walkInAddress?: string;
    spocName?: string; // Contact Person Name
    spocNumber?: string; // Contact Person Number

    // Salary Information
    salaryRange?: {
        min: number;
        max: number;
        currency: string;
    };
    salaryType?: 'fixed' | 'range' | 'negotiable';
    numberOfOpenings?: number;
    
    // System fields
    postedBy: ObjectId;
    status: 'pending' | 'active' | 'inactive' | 'closed' | 'blocked';
    createdAt: Date;
    updatedAt: Date;
}
import { ObjectId } from 'mongoose';

export interface JobPostRequest {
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
    
    // Walk-in Interview Details (optional, required when isWalkInInterview is true)
    walkInDate?: string;
    walkInTime?: string;
    walkInAddress?: string;
    spocName?: string; // Contact Person Name
    spocNumber?: string; // Contact Person Number
    
    // Salary Information
    salaryRange?: {
        min: number;
        max: number;
        currency?: string;
    };
    salaryType?: 'fixed' | 'range' | 'negotiable';
    
    // Additional fields from frontend
    regionalLanguages?: string[];
    noOfPositions?: number;
}

import { Document } from 'mongoose';

interface BasicInformation {
    companyName: string;
    companyLogo?: string;
    companyContactNumber: {
        number: string;
        countryCode: string;
    };
    companyEmail: string;
    password: string;
    websiteURL?: string;
    companyType: string;
}

interface SPOCInformation {
    fullName: string;
    contactNumber: {
        number: string;
        countryCode: string;
    };
    email: string;
}

export interface CorporateModelType extends Document {
    basicInformation: BasicInformation;
    spocInformation: SPOCInformation;
    status: 'active' | 'inactive' | 'blocked' | 'pending';
    addedBy?: string;
    // Progress tracking for multi-stage signup
    signupProgress: number;
    completedStages: number[];
    currentStage: number;
    isVerified: boolean;
    // Multi-stage signup fields
    nextStage?: number;
    companyDetails?: any;
    
    // Stage 2 fields (from frontend final-setup form)
    currentAddress?: string;
    city?: string;
    state?: string;
    pincode?: string;
    industryType?: 'manufacturing' | 'services' | 'trading' | 'other';
    panCardNumber?: string;
    panCardFile?: string;
    gstin?: string;
    
    // Bank details
    bankName?: string;
    bankAccountNumber?: string;
    ifscCode?: string;
    chequeOrStatementFile?: string;
    
    createdAt: Date;
    updatedAt: Date;
}
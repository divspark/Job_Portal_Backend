// Base trainer response
export interface TrainerBaseResponse {
    _id?: string; // ✅ Added trainer ID
    name: string;
    email: string;
    phoneNumber: string;
    profileImage?: string;
    signupProgress: number;
    completedStages: number[];
    currentStage: number;
    isVerified: boolean;
    status: string;
    token: string;
}

// Stage 1 completion response
export interface TrainerStage1Response extends TrainerBaseResponse {
    message: string;
    nextStage: number;
}

// Stage completion response
export interface TrainerStageResponse extends TrainerBaseResponse {
    message: string;
    nextStage?: number;
    isCompleted?: boolean;
}

// Login response
export interface TrainerLoginResponse extends TrainerBaseResponse {
    // Additional fields for full profile if needed
    panCardNumber?: string;
    aadharNumber?: string;
    permanentAddress?: string;
    currentAddress?: string;
    resume?: string;
    latestQualification?: string;
    totalYearsExperience?: number;
}

// Progress response
export interface TrainerProgressResponse {
    signupProgress: number;
    completedStages: number[];
    currentStage: number;
    totalStages: number;
    stageNames: string[];
}

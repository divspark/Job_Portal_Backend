// Base recruiter response
export interface RecruiterBaseResponse {
    firstName: string;
    lastName: string;
    email: string;
    recruiterId?: string;
    signupProgress: number;
    completedStages: number[];
    currentStage: number;
    isVerified: boolean;
    status: string;
    token: string;
}

// Stage completion response
export interface RecruiterStageResponse extends RecruiterBaseResponse {
    message: string;
    nextStage?: number;
    isCompleted?: boolean;
}

// Login response
export interface RecruiterMultiStageLoginResponse extends RecruiterBaseResponse {
    // Additional fields for full profile if needed
    phone?: any;
    currentAddress?: any;
    permanentAddress?: any;
    resume?: string;
    totalExperience?: number;
    about?: string;
}

// Progress response
export interface RecruiterProgressResponse {
    signupProgress: number;
    completedStages: number[];
    currentStage: number;
    totalStages: number;
    stageNames: string[];
}

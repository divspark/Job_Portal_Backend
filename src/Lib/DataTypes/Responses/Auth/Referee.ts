// Base referee response
export interface RefereeBaseResponse {
    firstName: string;
    lastName: string;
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

// Stage completion response
export interface RefereeStageResponse extends RefereeBaseResponse {
    message: string;
    nextStage?: number;
    isCompleted?: boolean;
}

// Login response
export interface RefereeLoginResponse extends RefereeBaseResponse {
    // Additional fields for full profile if needed
    currentCompany?: string;
    currentDesignation?: string;
    totalExperience?: number;
    refereeType?: string;
    organizationAffiliation?: string;
}

// Progress response
export interface RefereeProgressResponse {
    signupProgress: number;
    completedStages: number[];
    currentStage: number;
    totalStages: number;
    stageNames: string[];
}

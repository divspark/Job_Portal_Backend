export interface TrainingResponse {
    _id: string;
    title: string;
    description: string;
    trainingMode: string;
    sessionFrequency: string;
    totalDurationDays: number;
    hoursPerDay: number;
    minimumExperience: string;
    subjectMatterExpertise: string;
    participantsPerBatch: number;
    status: 'active' | 'inactive' | 'closed';
    createdAt: Date;
    updatedAt: Date;
    skillDetails: Array<{
        _id: string;
        name: string;
    }>;
}

export interface PublicTrainingResponse extends TrainingResponse {
    qualificationsRequired: string;
    sessionsExpected: number;
    travelRequired: boolean;
    languagesFluent: string[];
    studyMaterialsProvided: boolean;
    demoSessionBeforeConfirming: boolean;
    companyDetails: {
        companyName: string;
        companyLogo?: string;
        companyWebsite?: string;
    };
}

export interface TrainingStatsResponse {
    totalTrainings: number;
    modeDistribution: Record<string, number>;
    experienceDistribution: Record<string, number>;
}

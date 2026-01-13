export interface CreateSkillRequest {
    skillName: string;
}

export interface UpdateSkillRequest {
    skillName?: string;
    isActive?: boolean;
}

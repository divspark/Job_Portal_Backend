import { Document } from 'mongoose';

export interface SkillModelType extends Document {
    skillName: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

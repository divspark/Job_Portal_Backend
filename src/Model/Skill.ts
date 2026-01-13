import mongoose, { Schema } from 'mongoose';
import { SkillModelType } from '../Lib/DataTypes/Models/Skill';

const SkillSchema = new Schema<SkillModelType>(
    {
        skillName: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },
        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

// Index for better performance
SkillSchema.index({ isActive: 1 });

const SkillModel = mongoose.model<SkillModelType>('Skill', SkillSchema);

export default SkillModel;

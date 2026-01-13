import mongoose, { Schema, Document } from 'mongoose';
import { SectorSpecializationModelType } from '../Lib/DataTypes/Models/SectorSpecialization';

const SectorSpecializationSchema: Schema = new Schema<SectorSpecializationModelType<Document>>(
    {
        name: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },
        status: {
            type: String,
            enum: ['active', 'inactive'],
            default: 'active'
        }
    },
    {
        timestamps: true
    }
);

export default mongoose.model<SectorSpecializationModelType<Document>>(
    'SectorSpecialization',
    SectorSpecializationSchema
);

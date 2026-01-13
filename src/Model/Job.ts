import mongoose, { Schema, Document } from 'mongoose';
import { JobModelType } from '../Lib/DataTypes/Models/Job';

const JobSchema = new Schema<JobModelType>(
    {
        jobTitle: {
            type: String
        },
        jobType: {
            type: String
        },
        workingHours: {
            type: String
        },
        workingDays: {
            type: String
        },
        isSundayWorking: {
            type: Boolean
        },
        officeLocation: {
            type: String
        },
        city: {
            type: String
        },
        state: {
            type: String
        },
        pincode: {
            type: String
        },
        modeOfWork: {
            type: String
        },
        experienceLevel: {
            type: String
        },
        genderPreference: {
            type: String,
            enum: ['Male', 'Female', 'Others']
        },
        minimumEducation: {
            type: String
        },
        englishLevel: {
            type: String
        },
        regionalLanguageRequired: {
            type: Boolean,
            default: false
        },
        preferredAgeRange: {
            type: String
        },
        requiredSkills: [
            {
                type: Schema.Types.ObjectId,
                ref: 'Skill'
            }
        ],
        twoWheelerMandatory: {
            type: Boolean,
            default: false
        },
        jobDescription: {
            type: String,
            minlength: 50,
            maxlength: 2000
        },
        isWalkInInterview: {
            type: Boolean,
            default: false
        },
        walkInDate: {
            type: Date
        },
        walkInTime: {
            type: String
        },
        walkInAddress: {
            type: String
        },
        spocName: {
            type: String
        },
        spocNumber: {
            type: String
        },
        // Salary Information
        salaryRange: {
            min: { type: Number },
            max: { type: Number },
            currency: { type: String, default: 'INR' }
        },
        salaryType: {
            type: String,
            enum: ['fixed', 'range', 'negotiable'],
            default: 'negotiable'
        },
        numberOfOpenings: {
            type: Number,
            default: 1,
            min: 1
        },
        postedBy: {
            type: Schema.Types.ObjectId,
            ref: 'Corporate'
        },
        status: {
            type: String,
            enum: ['pending', 'active', 'inactive', 'closed', 'blocked'],
            default: 'pending'
        }
    },
    {
        timestamps: true
    }
);

const JobModel = mongoose.model<JobModelType>('Job', JobSchema);

export default JobModel;

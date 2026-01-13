import mongoose, { Document, Schema } from 'mongoose';
import type { UserModelType } from '../Lib/DataTypes/Models/User';
import passwordHash from 'password-hash';

const UserSchema = new Schema<UserModelType<Document>>(
    {
        firstName: {
            type: String,
            required: true
        },
        lastName: {
            type: String,
            required: true
        },
        email: {
            type: String,
            required: true,
            unique: true
        },
        password: String,
        profileImage: {
            type: String,
            default:
                'https://e7.pngegg.com/pngimages/867/694/png-clipart-user-profile-default-computer-icons-network-video-recorder-avatar-cartoon-maker-blue-text.png'
        },
        role: {
            type: String,
            enum: ['user', 'admin', 'recruiter', 'super-admin', 'trainer', 'jobseeker', 'referee'],
            default: 'user'
        },
        token: String
    },
    { timestamps: true }
);

UserSchema.methods.comparePassword = function (candidatePassword: string): boolean {
    return passwordHash.verify(candidatePassword, this.password);
};

const UserModel = mongoose.model<UserModelType<Document>>('User', UserSchema);
export default UserModel;

import { AddressType, PhoneType, ExperienceType, KycDetailsType } from '../../Models/Recruiter';

export type RecruiterBasicInfoRequest = {
    firstName: string;
    lastName: string;
    email: string;
    password?: string;
    profileImage: string;
    phone: PhoneType;
    currentAddress: AddressType;
    permanentAddress: AddressType;
    resume: string;
};



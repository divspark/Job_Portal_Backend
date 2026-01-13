import { AddressType, PhoneType } from '../../Models/Recruiter';

export type RecruiterLoginRequest = {
    email: string;
    password: string;
};

export type RecruiterLoginResponse = {
    firstName: string;
    lastName: string;
    email: string;
    phone: PhoneType;
    currentAddress: AddressType;
    permanentAddress: AddressType;
    profileImage?: string;
    resume?: string;
    token: string;
};

export type RecruiterRegistrationResponse = {
    firstName: string;
    lastName: string;
    email: string;
    phone: PhoneType;
    currentAddress: AddressType;
    permanentAddress: AddressType;
    profileImage?: string;
    resume?: string;
    token: string;
};

export type RecruiterProfileResponse = {
    _id: string;
    user: {
        _id: string;
        firstName: string;
        lastName: string;
        email: string;
        profileImage: string;
    };
    phone: {
        number: string;
        countryCode: string;
    };
    currentAddress: {
        address: string;
        city: string;
        pincode: string;
    };
    permanentAddress: {
        address: string;
        city: string;
        pincode: string;
    };
    resume?: string;
    sectorSpecialization?: {
        _id: string;
        name: string;
    }[];
    totalExperience?: number;
    experienceLevel?: string;
    lastOrganization?: {
        position: string;
        employmentType: string;
        startYear: number;
    };
    about?: string;
    currentStep: number;
    isVerified: boolean;
    createdAt: string;
    updatedAt?: string;
    token: string;
};

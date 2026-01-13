export type UserModelType<T> = T & {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    token: string;
    profileImage?: string;
    role: 'user' | 'admin' | 'recruiter' | 'super-admin' | 'trainer' | 'jobseeker' | 'referee';
    comparePassword?(candidatePassword: string): boolean;
};

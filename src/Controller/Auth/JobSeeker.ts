import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { InputValidator, dbError } from '../../Lib/Utils/ErrorHandler';
import { ResponseCode } from '../../Lib/Utils/ResponseCode';
import { Res } from '../../Lib/DataTypes/Common';
import JobSeekerModel from '../../Model/JobSeeker';
import passwordHash from 'password-hash';
import jwt from 'jsonwebtoken';

// Helper function to create JWT token
const createToken = (data: Record<string, any>): string => {
    return jwt.sign(data, process.env.JWT_SECRET ?? '', { expiresIn: '24h' });
};

// Stage names for progress tracking
const STAGE_NAMES = [
    'Basic Information',
    'Personal Details & Address',
    'Education & Experience',
    'Skills & Preferences',
    'Additional Information'
];

// Stage 1: Basic Information Signup (before dashboard access)
export const signupStage1 = (
    req: Request,
    res: Response
): void => {
    const validationRules = {
        name: 'required|string',
        email: 'required|email',
        password: 'required|string|minLength:6',
        'phone.number': 'required|string',
        'phone.countryCode': 'required|string',
        profilePicture: 'string'
    };

    InputValidator(req.body, validationRules)
        .then(() => {
            // Check if job seeker already exists
            JobSeekerModel.findOne({ email: req.body.email })
                .then((existingJobSeeker) => {
                    if (existingJobSeeker) {
                        res.status(ResponseCode.DUPLICATE_KEY_ERROR).json({
                            status: false,
                            message: 'Job seeker with this email already exists'
                        });
                        return;
                    }

                    // Create new job seeker
                    const jobSeekerId = new mongoose.Types.ObjectId();
                    const token = createToken({ 
                        _id: jobSeekerId, 
                        email: req.body.email, 
                        role: 'jobseeker' 
                    });

                    const jobSeekerData = {
                        _id: jobSeekerId,
                        name: req.body.name,
                        email: req.body.email,
                        password: passwordHash.generate(req.body.password, { saltLength: 10 }),
                        phone: req.body.phone,
                        profilePicture: req.body.profilePicture,
                        token,
                        signupProgress: 20, // 20% after stage 1 (1/5 stages)
                        completedStages: [1],
                        currentStage: 2,
                        isVerified: false,
                        status: 'pending'
                    };

                    const jobSeekerModel = new JobSeekerModel(jobSeekerData);

                    jobSeekerModel.save()
                        .then(() => {
                            const response = {
                                status: true,
                                message: 'Stage 1 completed successfully. You can now access the dashboard.',
                                data: {
                                    name: jobSeekerData.name,
                                    email: jobSeekerData.email,
                                    phone: jobSeekerData.phone,
                                    profilePicture: jobSeekerData.profilePicture,
                                    signupProgress: jobSeekerData.signupProgress,
                                    completedStages: jobSeekerData.completedStages,
                                    currentStage: jobSeekerData.currentStage,
                                    isVerified: jobSeekerData.isVerified,
                                    status: jobSeekerData.status,
                                    token: jobSeekerData.token,
                                    message: 'Please complete the remaining stages to activate your account',
                                    nextStage: 2
                                }
                            };
                            res.status(ResponseCode.SUCCESS).json(response);
                        })
                        .catch((error) => dbError(error, res));
                })
                .catch((error) => dbError(error, res));
        })
        .catch((error) => {
            res.status(ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: error
            });
        });
};

// Stage 2: Education Details (after dashboard access)
export const signupStage2 = (
    req: Request,
    res: Response
): void => {
    const validationRules = {
        education: 'required|array',
        'education.*.degree': 'required|string',
        'education.*.institution': 'required|string',
        'education.*.studyType': 'required|string',
        'education.*.startDate': 'required|string',
        'education.*.endDate': 'required|string',
        'education.*.document': 'string',
        'education.*.fieldOfStudy': 'required|string'
    };

    InputValidator(req.body, validationRules)
        .then(() => {
            const jobSeekerId = req.User?._id;
            if (!jobSeekerId) {
                res.status(ResponseCode.AUTH_ERROR).json({
                    status: false,
                    message: 'Authentication required'
                });
                return;
            }

            JobSeekerModel.findById(jobSeekerId)
                .then((jobSeeker) => {
                    if (!jobSeeker) {
                        res.status(ResponseCode.NOT_FOUND_ERROR).json({
                            status: false,
                            message: 'Job seeker not found'
                        });
                        return;
                    }

                    // Update job seeker with stage 2 data
                    const updateData = {
                        ...req.body,
                        signupProgress: 40, // 40% after stage 2
                        completedStages: [...jobSeeker.completedStages, 2],
                        currentStage: 3
                    };

                    JobSeekerModel.findByIdAndUpdate(jobSeekerId, updateData, { new: true })
                        .then((updatedJobSeeker) => {
                            if (!updatedJobSeeker) {
                                res.status(ResponseCode.NOT_FOUND_ERROR).json({
                                    status: false,
                                    message: 'Failed to update job seeker'
                                });
                                return;
                            }

                            const response = {
                                status: true,
                                message: 'Stage 2 (Education Details) completed successfully',
                                data: {
                                    name: updatedJobSeeker.name,
                                    email: updatedJobSeeker.email,
                                    signupProgress: updatedJobSeeker.signupProgress,
                                    completedStages: updatedJobSeeker.completedStages,
                                    currentStage: updatedJobSeeker.currentStage,
                                    token: updatedJobSeeker.token,
                                    nextStage: 3
                                }
                            };
                            res.status(ResponseCode.SUCCESS).json(response);
                        })
                        .catch((error) => dbError(error, res));
                })
                .catch((error) => dbError(error, res));
        })
        .catch((error) => {
            res.status(ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: error
            });
        });
};

// Stage 3: Work Experience & Preferences (after dashboard access)
export const signupStage3 = (
    req: Request,
    res: Response
): void => {
    const validationRules = {
        experienceDetails: 'array',
        totalExperience: 'numeric',
        totalExperienceInMonth: 'numeric',
        currentWorkingStatus: 'string|in:working,not-working,serving-notice-period',
        noticePeriod: 'numeric',
        resume: 'string',
        skills: 'array',
        sectorPreference: 'array',
        currentSalary: 'numeric',
        expectedSalary: 'numeric',
        roleLookingFor: 'string',
        currentIndustry: 'string',
        areaOfExpertise: 'string',
        functionalArea: 'string',
        preferredLocation: 'string',
        ctc: 'numeric',
        expectedCtc: 'numeric'
    };

    InputValidator(req.body, validationRules)
        .then(() => {
            const jobSeekerId = req.User?._id;
            if (!jobSeekerId) {
                res.status(ResponseCode.AUTH_ERROR).json({
                    status: false,
                    message: 'Authentication required'
                });
                return;
            }

            JobSeekerModel.findById(jobSeekerId)
                .then((jobSeeker) => {
                    if (!jobSeeker) {
                        res.status(ResponseCode.NOT_FOUND_ERROR).json({
                            status: false,
                            message: 'Job seeker not found'
                        });
                        return;
                    }

                    // Update job seeker with stage 3 data
                    const updateData = {
                        ...req.body,
                        signupProgress: 60, // 60% after stage 3
                        completedStages: [...jobSeeker.completedStages, 3],
                        currentStage: 4
                    };

                    JobSeekerModel.findByIdAndUpdate(jobSeekerId, updateData, { new: true })
                        .then((updatedJobSeeker) => {
                            if (!updatedJobSeeker) {
                                res.status(ResponseCode.NOT_FOUND_ERROR).json({
                                    status: false,
                                    message: 'Failed to update job seeker'
                                });
                                return;
                            }

                            const response = {
                                status: true,
                                message: 'Stage 3 (Work Experience & Preferences) completed successfully',
                                data: {
                                    name: updatedJobSeeker.name,
                                    email: updatedJobSeeker.email,
                                    signupProgress: updatedJobSeeker.signupProgress,
                                    completedStages: updatedJobSeeker.completedStages,
                                    currentStage: updatedJobSeeker.currentStage,
                                    token: updatedJobSeeker.token,
                                    nextStage: 4
                                }
                            };
                            res.status(ResponseCode.SUCCESS).json(response);
                        })
                        .catch((error) => dbError(error, res));
                })
                .catch((error) => dbError(error, res));
        })
        .catch((error) => {
            res.status(ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: error
            });
        });
};

// Stage 4: Certifications (after dashboard access)
export const signupStage4 = (
    req: Request,
    res: Response
): void => {
    const validationRules = {
        certifications: 'array',
        'certifications.*.name': 'string',
        'certifications.*.organization': 'string',
        'certifications.*.issueDate': 'date',
        'certifications.*.expiryDate': 'date'
    };

    InputValidator(req.body, validationRules)
        .then(() => {
            const jobSeekerId = req.User?._id;
            if (!jobSeekerId) {
                res.status(ResponseCode.AUTH_ERROR).json({
                    status: false,
                    message: 'Authentication required'
                });
                return;
            }

            JobSeekerModel.findById(jobSeekerId)
                .then((jobSeeker) => {
                    if (!jobSeeker) {
                        res.status(ResponseCode.NOT_FOUND_ERROR).json({
                            status: false,
                            message: 'Job seeker not found'
                        });
                        return;
                    }

                    // Update job seeker with stage 4 data
                    const updateData = {
                        ...req.body,
                        signupProgress: 80, // 80% after stage 4
                        completedStages: [...jobSeeker.completedStages, 4],
                        currentStage: 5
                    };

                    JobSeekerModel.findByIdAndUpdate(jobSeekerId, updateData, { new: true })
                        .then((updatedJobSeeker) => {
                            if (!updatedJobSeeker) {
                                res.status(ResponseCode.NOT_FOUND_ERROR).json({
                                    status: false,
                                    message: 'Failed to update job seeker'
                                });
                                return;
                            }

                            const response = {
                                status: true,
                                message: 'Stage 4 (Certifications) completed successfully',
                                data: {
                                    name: updatedJobSeeker.name,
                                    email: updatedJobSeeker.email,
                                    signupProgress: updatedJobSeeker.signupProgress,
                                    completedStages: updatedJobSeeker.completedStages,
                                    currentStage: updatedJobSeeker.currentStage,
                                    token: updatedJobSeeker.token,
                                    nextStage: 5
                                }
                            };
                            res.status(ResponseCode.SUCCESS).json(response);
                        })
                        .catch((error) => dbError(error, res));
                })
                .catch((error) => dbError(error, res));
        })
        .catch((error) => {
            res.status(ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: error
            });
        });
};

// Stage 5: Additional Information (final stage)
export const signupStage5 = (
    req: Request,
    res: Response
): void => {
    const validationRules = {
        certifications: 'array',
        maritalStatus: 'string|in:single,married,divorced,widowed',
        handelTeams: 'boolean',
        handelTeamExperience: 'numeric',
        willingToWork6Days: 'boolean',
        willingToRelocate: 'boolean',
        relocationPreference: 'string',
        joinInStartup: 'boolean',
        isDifferentlyAbled: 'boolean',
        hasMedicalProblem: 'boolean',
        medicalProblemDetails: 'string',
        willingToTravel: 'boolean',
        languages: 'array'
    };

    InputValidator(req.body, validationRules)
        .then(() => {
            const jobSeekerId = req.User?._id;
            if (!jobSeekerId) {
                res.status(ResponseCode.AUTH_ERROR).json({
                    status: false,
                    message: 'Authentication required'
                });
                return;
            }

            JobSeekerModel.findById(jobSeekerId)
                .then((jobSeeker) => {
                    if (!jobSeeker) {
                        res.status(ResponseCode.NOT_FOUND_ERROR).json({
                            status: false,
                            message: 'Job seeker not found'
                        });
                        return;
                    }

                    // Update job seeker with stage 5 data (final stage)
                    const updateData = {
                        ...req.body,
                        signupProgress: 100, // 100% completion
                        completedStages: [...jobSeeker.completedStages, 5],
                        currentStage: 5, // All stages complete
                        status: 'active' // Activate account after completion
                    };

                    JobSeekerModel.findByIdAndUpdate(jobSeekerId, updateData, { new: true })
                        .then((updatedJobSeeker) => {
                            if (!updatedJobSeeker) {
                                res.status(ResponseCode.NOT_FOUND_ERROR).json({
                                    status: false,
                                    message: 'Failed to update job seeker'
                                });
                                return;
                            }

                            const response = {
                                status: true,
                                message: 'Congratulations! All signup stages completed successfully. Your account is now active.',
                                data: {
                                    name: updatedJobSeeker.name,
                                    email: updatedJobSeeker.email,
                                    signupProgress: updatedJobSeeker.signupProgress,
                                    completedStages: updatedJobSeeker.completedStages,
                                    currentStage: updatedJobSeeker.currentStage,
                                    status: updatedJobSeeker.status,
                                    token: updatedJobSeeker.token,
                                    isCompleted: true
                                }
                            };
                            res.status(ResponseCode.SUCCESS).json(response);
                        })
                        .catch((error) => dbError(error, res));
                })
                .catch((error) => dbError(error, res));
        })
        .catch((error) => {
            res.status(ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: error
            });
        });
};

// Login
export const login = (
    req: Request,
    res: Response
): void => {
    InputValidator(req.body, {
        email: 'required|email',
        password: 'required|string'
    })
        .then(() => {
            const { email, password } = req.body;

            JobSeekerModel.findOne({ email })
                .then((jobSeeker) => {
                    if (!jobSeeker || !jobSeeker.comparePassword || !jobSeeker.comparePassword(password)) {
                        res.status(ResponseCode.AUTH_ERROR).json({
                            status: false,
                            message: 'Invalid email or password'
                        });
                        return;
                    }

                    // Generate new token
                    const token = createToken({
                        _id: jobSeeker._id,
                        email: jobSeeker.email,
                        role: 'jobseeker'
                    });

                    // Update token in database
                    jobSeeker.token = token;
                    jobSeeker.save();

                    const jobSeekerData = jobSeeker.toObject();
                    const response = {
                        status: true,
                        message: 'Login successful',
                        data: {
                            ...jobSeekerData,
                            token
                        }
                    };
                    res.status(ResponseCode.SUCCESS).json(response);
                })
                .catch((error) => dbError(error, res));
        })
        .catch((error) => {
            res.status(ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: error
            });
        });
};

// Get signup progress
export const getProgress = (
    req: Request,
    res: Response
): void => {
    const jobSeekerId = req.User?._id;
    if (!jobSeekerId) {
        res.status(ResponseCode.AUTH_ERROR).json({
            status: false,
            message: 'Authentication required'
        });
        return;
    }

    JobSeekerModel.findById(jobSeekerId)
        .then((jobSeeker) => {
            if (!jobSeeker) {
                res.status(ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'Job seeker not found'
                });
                return;
            }

            const response = {
                status: true,
                message: 'Progress retrieved successfully',
                data: {
                    signupProgress: jobSeeker.signupProgress,
                    completedStages: jobSeeker.completedStages,
                    currentStage: jobSeeker.currentStage,
                    totalStages: 5,
                    stageNames: STAGE_NAMES
                }
            };
            res.status(ResponseCode.SUCCESS).json(response);
        })
        .catch((error) => dbError(error, res));
};

const JobSeekerAuthController = {
    signupStage1,
    signupStage2,
    signupStage3,
    signupStage4,
    signupStage5,
    login,
    getProgress
};

export default JobSeekerAuthController;

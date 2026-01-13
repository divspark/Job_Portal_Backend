import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { InputValidator, dbError } from '../../Lib/Utils/ErrorHandler';
import { ResponseCode } from '../../Lib/Utils/ResponseCode';
import { Res } from '../../Lib/DataTypes/Common';
import CorporateModel from '../../Model/Corporate';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const createToken = (data: Record<string, any>): string => {
    return jwt.sign(data, process.env.JWT_SECRET ?? '', { expiresIn: '24h' });
};

// Stage 1: Basic Company Information
const signupStage1 = async (
    req: Request,
    res: Response<Res<any>>
): Promise<void> => {
    try {
        console.log('=== Corporate Stage 1 - START ===');
        console.log('Request body:', JSON.stringify(req.body, null, 2));
        console.log('Request headers:', req.headers);
        
        // Skip validation for now to focus on core functionality

        // Validate required fields
        if (!req.body.basicInformation || !req.body.spocInformation) {
            res.status(ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: 'Both basicInformation and spocInformation are required'
            });
            return;
        }

        // Check if company already exists
        const existingCorporate = await CorporateModel.findOne({
            'basicInformation.companyEmail': req.body.basicInformation.companyEmail
        });

        if (existingCorporate) {
            res.status(ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: 'Company with this email already exists'
            });
            return;
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(req.body.basicInformation.password, salt);

        // Create corporate with stage 1 data
        const corporate = new CorporateModel({
            basicInformation: {
                ...req.body.basicInformation,
                password: hashedPassword
            },
            spocInformation: req.body.spocInformation,
            signupProgress: 50, // 50% after stage 1 (2 stages total: stage1 + stage2)
            completedStages: [1],
            currentStage: 2,
            nextStage: 2,
            status: 'pending'
        });

        await corporate.save();

        // Generate token
        const token = createToken({
            _id: corporate._id,
            email: corporate.basicInformation.companyEmail,
            role: 'corporate'
        });

        res.status(ResponseCode.SUCCESS).json({
            status: true,
            message: 'Stage 1 completed successfully',
            data: {
                _id: (corporate._id as any).toString(), // ✅ Added corporate ID
                token,
                companyName: corporate.basicInformation.companyName,
                companyEmail: corporate.basicInformation.companyEmail,
                role: 'corporate',
                signupProgress: corporate.signupProgress,
                completedStages: corporate.completedStages,
                currentStage: corporate.currentStage,
                nextStage: corporate.nextStage,
                status: corporate.status,
                isVerified: corporate.isVerified
            }
        });
    } catch (error) {
        console.error('Error in signupStage1:', error);
        dbError(error, res);
    }
};

// Stage 2: Company Details and Bank Information (Frontend Form Completion)
const signupStage2 = async (
    req: Request,
    res: Response<Res<any>>
): Promise<void> => {
    try {
        console.log('=== Corporate Stage 2 - START ===');
        console.log('Request body:', JSON.stringify(req.body, null, 2));
        
        const userId = req.User?._id;

        if (!userId) {
            res.status(ResponseCode.AUTH_ERROR).json({
                status: false,
                message: 'Authentication required'
            });
            return;
        }

        // Find corporate user
        const corporate = await CorporateModel.findById(userId);

        if (!corporate) {
            res.status(ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Corporate account not found'
            });
            return;
        }

        // Prepare stage 2 data based on frontend payload structure
        const stage2Data: any = {
            // Address information (common for both company types)
            currentAddress: req.body.currentAddress,
            city: req.body.city,
            state: req.body.state,
            pincode: req.body.pincode,
            
            // Company-specific information
            industryType: req.body.industryType, // Only for private companies
            panCardNumber: req.body.panCardNumber,
            panCardFile: req.body.panCardFile,
            gstin: req.body.gstin,
            
            // Bank details
            bankName: req.body.bankName,
            bankAccountNumber: req.body.bankAccountNumber,
            ifscCode: req.body.ifscCode,
            chequeOrStatementFile: req.body.chequeOrStatementFile
        };

        // Update corporate with stage 2 data
        Object.assign(corporate, stage2Data);
        corporate.signupProgress = 100; // 100% after stage 2
        corporate.completedStages = [1, 2];
        corporate.currentStage = 2;
        corporate.nextStage = undefined; // No more stages
        corporate.status = 'pending'; // ✅ Pending until admin approval

        await corporate.save();

        // Generate new token
        const token = createToken({
            _id: corporate._id,
            email: corporate.basicInformation.companyEmail,
            role: 'corporate'
        });

        res.status(ResponseCode.SUCCESS).json({
            status: true,
            message: 'Corporate signup completed successfully!',
            data: {
                _id: (corporate._id as any).toString(), // ✅ Added corporate ID
                token,
                companyName: corporate.basicInformation.companyName,
                companyEmail: corporate.basicInformation.companyEmail,
                role: 'corporate',
                signupProgress: corporate.signupProgress,
                completedStages: corporate.completedStages,
                currentStage: corporate.currentStage,
                nextStage: corporate.nextStage,
                status: corporate.status,
                isVerified: corporate.isVerified
            }
        });
    } catch (error) {
        console.error('Error in signupStage2:', error);
        dbError(error, res);
    }
};

// Login function
const login = async (
    req: Request,
    res: Response<Res<any>>
): Promise<void> => {
    try {
        await InputValidator(req.body, {
            email: 'required|email',
            password: 'required|string'
        });

        const corporate = await CorporateModel.findOne({
            'basicInformation.companyEmail': req.body.email
        });

        if (!corporate) {
            res.status(ResponseCode.AUTH_ERROR).json({
                status: false,
                message: 'Invalid email or password'
            });
            return;
        }

        // Verify password
        const isValidPassword = await bcrypt.compare(
            req.body.password,
            corporate.basicInformation.password
        );

        if (!isValidPassword) {
            res.status(ResponseCode.AUTH_ERROR).json({
                status: false,
                message: 'Invalid email or password'
            });
            return;
        }

        // Generate token
        const token = createToken({
            _id: corporate._id,
            email: corporate.basicInformation.companyEmail,
            role: 'corporate'
        });

        res.status(ResponseCode.SUCCESS).json({
            status: true,
            message: 'Login successful',
            data: {
                token,
                companyName: corporate.basicInformation.companyName,
                companyEmail: corporate.basicInformation.companyEmail,
                role: 'corporate',
                signupProgress: corporate.signupProgress,
                completedStages: corporate.completedStages,
                currentStage: corporate.currentStage,
                nextStage: corporate.nextStage,
                status: corporate.status,
                isVerified: corporate.isVerified
            }
        });
    } catch (error) {
        console.error('Error in login:', error);
        dbError(error, res);
    }
};

// Get signup progress
const getProgress = async (
    req: Request,
    res: Response<Res<any>>
): Promise<void> => {
    try {
        const userId = req.User?._id;
        if (!userId) {
            res.status(ResponseCode.AUTH_ERROR).json({
                status: false,
                message: 'Authentication required'
            });
            return;
        }

        // Find corporate user
        const corporate = await CorporateModel.findById(userId);
        if (!corporate) {
            res.status(ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Corporate account not found'
            });
            return;
        }

        // Use progress data stored in the database (already set by signup stages)
        const actualProgress = corporate.signupProgress || 0;
        const actualCompletedStages = corporate.completedStages || [];
        const actualCurrentStage = corporate.currentStage || 1;

        // Define stage names for corporate (2 stages)
        const STAGE_NAMES = {
            1: 'Basic Information & SPOC Details',
            2: 'Company Details & Bank Information'
        };

        // Return complete profile data (same as profile API)
        const corporateAny = corporate as any;
        const response: any = {
            _id: corporate._id,
            basicInformation: {
                companyName: corporate.basicInformation?.companyName,
                companyLogo: corporate.basicInformation?.companyLogo,
                companyContactNumber: corporate.basicInformation?.companyContactNumber,
                companyEmail: corporate.basicInformation?.companyEmail,
                websiteURL: corporate.basicInformation?.websiteURL,
                companyType: corporate.basicInformation?.companyType,
                companyDescription: corporateAny.basicInformation?.companyDescription
            },
            spocInformation: corporate.spocInformation,
            
            // Address & Location
            currentAddress: corporateAny.currentAddress,
            city: corporateAny.city,
            state: corporateAny.state,
            pincode: corporateAny.pincode,
            industryType: corporateAny.industryType,
            
            // Documents
            panCardNumber: corporateAny.panCardNumber,
            panCardFile: corporateAny.panCardFile,
            gstin: corporateAny.gstin,
            
            // Bank Details
            bankName: corporateAny.bankName,
            bankAccountNumber: corporateAny.bankAccountNumber,
            ifscCode: corporateAny.ifscCode,
            cancelledChequeImage: corporateAny.chequeOrStatementFile,
            
            // Status & Progress
            status: corporate.status,
            isVerified: corporateAny.isVerified,
            signupProgress: actualProgress,
            completedStages: actualCompletedStages,
            currentStage: actualCurrentStage,
            totalStages: 2,
            stageNames: STAGE_NAMES,
            
            // System Fields
            role: "corporate",
            addedBy: corporateAny.addedBy,
            createdAt: corporate.createdAt,
            updatedAt: corporate.updatedAt
        };

        res.status(ResponseCode.SUCCESS).json({
            status: true,
            message: 'Progress retrieved successfully',
            data: response
        });
    } catch (error) {
        console.error('Error in getProgress:', error);
        dbError(error, res);
    }
};

// Simple test endpoint
const test = async (
    req: Request,
    res: Response<Res<any>>
): Promise<void> => {
    res.status(200).json({
        status: true,
        message: 'Test endpoint working',
        data: { body: req.body }
    });
};

const CorporateMultiStageAuthController = {
    signupStage1,
    signupStage2,
    login,
    getProgress,
    test
};

export default CorporateMultiStageAuthController;

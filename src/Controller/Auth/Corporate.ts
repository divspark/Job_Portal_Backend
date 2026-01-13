import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { InputValidator, dbError } from '../../Lib/Utils/ErrorHandler';
import { ResponseCode } from '../../Lib/Utils/ResponseCode';
import { Res } from '../../Lib/DataTypes/Common';
import CorporateModel from '../../Model/Corporate';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import {
    CorporateLoginRequest,
    CorporateRegistrationRequest
} from '../../Lib/DataTypes/Requests/Corporate';
import { CorporateResponse } from '../../Lib/DataTypes/Responses/Corporate';

const createToken = (payload: Record<string, any>): string => {
    return jwt.sign(payload, process.env.JWT_SECRET ?? '', { expiresIn: '24h' });
};

const register = async (
    req: Request<any, any, CorporateRegistrationRequest>,
    res: Response<Res<CorporateResponse>>
): Promise<void> => {
    try {
        // Validate input
        await InputValidator(req.body, {
            'basicInformation.companyName': 'string',
            'basicInformation.companyContactNumber.number': 'string',
            'basicInformation.companyContactNumber.countryCode': 'string',
            'basicInformation.companyEmail': 'required|email',
            'basicInformation.password': 'required|string',
            'basicInformation.companyType': 'string',
            'spocInformation.fullName': 'string',
            'spocInformation.contactNumber.number': 'string',
            'spocInformation.contactNumber.countryCode': 'string',
            'spocInformation.email': 'email'
        });

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(req.body.basicInformation.password, salt);
        req.body.basicInformation.password = hashedPassword;

        // Create new corporate account
        const corporate = new CorporateModel({
            basicInformation: req.body.basicInformation,
            spocInformation: req.body.spocInformation,
            status: 'pending' // Should be pending until all stages complete
        });

        await corporate.save();

        // Generate token
        const token = createToken({
            _id: corporate._id,
            email: req.body.basicInformation.companyEmail,
            role: 'corporate'
        });

        res.status(ResponseCode.SUCCESS).json({
            status: true,
            message: 'Registration successful',
            data: {
                token,
                companyName: req.body.basicInformation.companyName,
                companyEmail: req.body.basicInformation.companyEmail,
                role: 'corporate',
                signupProgress: corporate.signupProgress,
                completedStages: corporate.completedStages,
                currentStage: corporate.currentStage,
                status: corporate.status,
                isVerified: corporate.isVerified
            }
        });
    } catch (error) {
        dbError(error, res);
    }
};

const login = async (
    req: Request<any, any, CorporateLoginRequest>,
    res: Response<Res<CorporateResponse>>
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

        // Generate new token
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
                status: corporate.status,
                isVerified: corporate.isVerified
            }
        });
    } catch (error) {
        dbError(error, res);
    }
};

const CorporateAuthController = {
    register,
    login
};

export default CorporateAuthController;

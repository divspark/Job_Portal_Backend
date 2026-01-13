import { Request, Response } from 'express';
import { InputValidator, dbError } from '../../Lib/Utils/ErrorHandler';
import { ResponseCode } from '../../Lib/Utils/ResponseCode';
import { Res } from '../../Lib/DataTypes/Common';
import UserModel from '../../Model/User';
import jwt from 'jsonwebtoken';

// Helper function to create JWT token
const createToken = (data: Record<string, any>): string => {
    return jwt.sign(data, process.env.JWT_SECRET ?? '', { expiresIn: '24h' });
};

// Admin login request interface
interface AdminLoginRequest {
    email: string;
    password: string;
}

// Admin login response interface
interface AdminLoginResponse {
    firstName: string;
    lastName: string;
    email: string;
    role: string;
    profileImage?: string;
    token: string;
}

// Admin Login
const adminLogin = (
    req: Request<any, any, AdminLoginRequest>,
    res: Response<Res<AdminLoginResponse>>
): void => {
    InputValidator(req.body, {
        email: 'required|email',
        password: 'required|string'
    })
        .then(() => {
            const { email, password } = req.body;

            UserModel.findOne({ email, role: 'admin' })
                .then((user) => {
                    if (!user || !user.comparePassword || !user.comparePassword(password)) {
                        res.status(ResponseCode.AUTH_ERROR).json({
                            status: false,
                            message: 'Invalid email or password'
                        });
                        return;
                    }

                    // Generate new token
                    const token = createToken({
                        _id: user._id,
                        email: user.email,
                        role: user.role
                    });

                    // Update token in database
                    user.token = token;
                    user.save();

                    const userData = user.toObject();
                    const response: Res<AdminLoginResponse> = {
                        status: true,
                        message: 'Admin login successful',
                        data: {
                            firstName: userData.firstName,
                            lastName: userData.lastName,
                            email: userData.email,
                            role: userData.role,
                            profileImage: userData.profileImage,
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

// Super Admin Login
const superAdminLogin = (
    req: Request<any, any, AdminLoginRequest>,
    res: Response<Res<AdminLoginResponse>>
): void => {
    InputValidator(req.body, {
        email: 'required|email',
        password: 'required|string'
    })
        .then(() => {
            const { email, password } = req.body;

            UserModel.findOne({ email, role: 'super-admin' })
                .then((user) => {
                    if (!user || !user.comparePassword || !user.comparePassword(password)) {
                        res.status(ResponseCode.AUTH_ERROR).json({
                            status: false,
                            message: 'Invalid email or password'
                        });
                        return;
                    }

                    // Generate new token
                    const token = createToken({
                        _id: user._id,
                        email: user.email,
                        role: user.role
                    });

                    // Update token in database
                    user.token = token;
                    user.save();

                    const userData = user.toObject();
                    const response: Res<AdminLoginResponse> = {
                        status: true,
                        message: 'Super admin login successful',
                        data: {
                            firstName: userData.firstName,
                            lastName: userData.lastName,
                            email: userData.email,
                            role: userData.role,
                            profileImage: userData.profileImage,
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

// Get current admin/super-admin profile
const getProfile = (
    req: Request,
    res: Response<Res<AdminLoginResponse>>
): void => {
    const userId = req.User?._id;
    const userRole = req.User?.role;
    
    if (!userId || (userRole !== 'admin' && userRole !== 'super-admin')) {
        res.status(ResponseCode.AUTH_ERROR).json({
            status: false,
            message: 'Authentication required'
        });
        return;
    }

    UserModel.findById(userId)
        .then((user) => {
            if (!user) {
                res.status(ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'User not found'
                });
                return;
            }

            const userData = user.toObject();
            const response: Res<AdminLoginResponse> = {
                status: true,
                message: 'Profile retrieved successfully',
                data: {
                    firstName: userData.firstName,
                    lastName: userData.lastName,
                    email: userData.email,
                    role: userData.role,
                    profileImage: userData.profileImage,
                    token: userData.token
                }
            };
            res.status(ResponseCode.SUCCESS).json(response);
        })
        .catch((error) => dbError(error, res));
};

const AdminAuthController = {
    adminLogin,
    superAdminLogin,
    getProfile
};

export default AdminAuthController;

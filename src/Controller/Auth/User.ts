import { Request, Response } from 'express';
import { UserLoginRequest, UserRegisterRequest } from '../../Lib/DataTypes/Requests/Auth/User';
import { UserLoginResponse, UserRegisterResponse } from '../../Lib/DataTypes/Responses/Auth/User';
import UserModel from '../../Model/User';
import { UserModelType } from '../../Lib/DataTypes/Models/User';
import passwordHash from 'password-hash';
import mongoose, { Document } from 'mongoose';
import jwt from 'jsonwebtoken';
import { InputValidator, dbError } from '../../Lib/Utils/ErrorHandler';
import { Res } from '../../Lib/DataTypes/Common';
import { ResponseCode } from '../../Lib/Utils/ResponseCode';

const createToken = (data: Record<string, any>): string => {
    return jwt.sign(data, process.env.JWT_SECRET ?? '', { expiresIn: '24h' });
};

const login = (
    req: Request<any, any, UserLoginRequest>,
    res: Response<Res<UserLoginResponse>>
): void => {
    const { email, password } = req.body;

    UserModel.findOne({ email })
        .then((result) => {
            if (result && result.comparePassword && result.comparePassword(password)) {
                const response: Res<UserLoginResponse> = {
                    data: {
                        token: createToken({ _id: result._id, email: result.email, role: result.role }),
                    },
                    status: true,
                    message: 'Success'
                };
                res.status(ResponseCode.SUCCESS).json(response);
            } else {
                res.status(ResponseCode.NOT_FOUND_ERROR).json({
                    status: false,
                    message: 'No admin found'
                });
            }
        })
        .catch((error) => {
            dbError(error, res);
        });
};

const register = (
    req: Request<any, any, UserRegisterRequest>,
    res: Response<Res<UserRegisterResponse>>
): void => {
    InputValidator(req.body, {
        email: 'required|email',
        password: 'required|minLength:6',
        firstName: 'required',
        lastName: 'required',
        role: 'required|in:user,admin,recruiter,super-admin'
    })
        .then(() => {
            //*check if the user is already in the database
            UserModel.findOne({ email: req.body.email }).then((result) => {
                if (result) {
                    res.status(ResponseCode.DUPLICATE_KEY_ERROR).json({
                        status: false,
                        message: 'User already exists'
                    });
                    return;
                }
                const _id = new mongoose.Types.ObjectId();
                const userData: UserModelType<{ _id: mongoose.Types.ObjectId }> = {
                    ...req.body,
                    password: passwordHash.generate(req.body.password, { saltLength: 10 }),
                    token: createToken({ _id, email: req.body.email, role: req.body.role }),
                    _id,
                    role: req.body.role as 'user' | 'admin' | 'recruiter' | 'super-admin'
                };
                const userModel = new UserModel(userData);

                userModel
                    .save()
                    .then(() => {
                        const response: Res<UserRegisterResponse> = {
                            data: {
                                token: userData.token
                            },
                            status: true,
                            message: 'Success'
                        };
                        res.status(ResponseCode.SUCCESS).json(response);
                    })
                    .catch((error) => {
                        dbError(error, res);
                    });
            });
        })
        .catch((error) => {
            res.status(ResponseCode.VALIDATION_ERROR).json({
                status: false,
                message: error
            });
        });
};

const UserAuthController = {
    login,
    register
};

export default UserAuthController;

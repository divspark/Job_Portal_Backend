import { NextFunction, Request, Response } from 'express';
import { Res } from '../DataTypes/Common';
import { ResponseCode } from './ResponseCode';
import User from '../../Model/User';

export const superAdminMiddleware = async (
    req: Request,
    res: Response<Res>,
    next: NextFunction
): Promise<void> => {
    try {
        // First check if User was set by the auth middleware
        if (!req.User || !req.User._id) {
            res.status(ResponseCode.AUTH_ERROR).json({
                status: false,
                message: 'Authentication required!'
            });
            return;
        }

        // Find the user and check if they are an admin
        const user = await User.findById(req.User._id);

        if (!user || user.role !== 'super-admin') {
            res.status(ResponseCode.FORBIDDEN).json({
                status: false,
                message: 'Super Admin access required!'
            });
            return;
        }

        next();
    } catch (error) {
        res.status(ResponseCode.SERVER_ERROR).json({
            status: false,
            message: 'Server error!'
        });
    }
};

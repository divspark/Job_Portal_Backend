import { NextFunction, Request, Response } from 'express';
import { AdminFeatureType } from '../DataTypes/Models/Admin';
import { Res } from '../DataTypes/Common';
import { ResponseCode } from './ResponseCode';
import AdminModel from '../../Model/Admin';

// Middleware to check if user is admin (super-admin or admin)
export const adminMiddleware = (req: Request, res: Response<Res>, next: NextFunction): void => {
    const authHeader: string | undefined = req.headers.authorization;

    if (!authHeader) {
        res.status(ResponseCode.AUTH_ERROR).json({
            status: false,
            message: 'No credentials sent!'
        });
        return;
    }

    try {
        // Extract token from "Bearer <token>"
        const token = authHeader.split(' ')[1];
        if (!token) {
            res.status(ResponseCode.AUTH_ERROR).json({
                status: false,
                message: 'Invalid token format'
            });
            return;
        }

        // Verify JWT token
        const jwt = require('jsonwebtoken');
        const decrypted = jwt.verify(token, process.env.JWT_SECRET ?? '', { ignoreExpiration: true });

        // Check if token contains admin data (support both adminType and role)
        const adminType = decrypted.adminType || decrypted.role;
        if (
            !adminType ||
            (adminType !== 'super-admin' && adminType !== 'admin')
        ) {
            res.status(ResponseCode.AUTH_ERROR).json({
                status: false,
                message: 'Invalid admin token'
            });
            return;
        }

        // Attach admin info to request
        req.User = {
            _id: decrypted._id,
            email: decrypted.email,
            role: adminType,
            adminType: adminType,
            allowedFeatures: decrypted.allowedFeatures || []
        };

        next();
    } catch (error) {
        console.log('Admin middleware error:', error);
        res.status(ResponseCode.AUTH_ERROR).json({
            status: false,
            message: 'Auth error!'
        });
    }
};

// Middleware to check if user is Super Admin only
export const superAdminMiddleware = (
    req: Request,
    res: Response<Res>,
    next: NextFunction
): void => {
    const currentAdmin = req.User;

    if (!currentAdmin || currentAdmin.adminType !== 'super-admin') {
        res.status(ResponseCode.AUTH_ERROR).json({
            status: false,
            message: 'Super Admin access required'
        });
        return;
    }

    next();
};

// Middleware to check specific feature permission
export const featurePermissionMiddleware = (requiredFeature: AdminFeatureType) => {
    return (req: Request, res: Response<Res>, next: NextFunction): void => {
        const currentAdmin = req.User;

        if (!currentAdmin) {
            res.status(ResponseCode.AUTH_ERROR).json({
                status: false,
                message: 'Authentication required'
            });
            return;
        }

        // Super admin has all features
        if (currentAdmin.adminType === 'super-admin') {
            next();
            return;
        }

        // Check if admin has the required feature
        if (
            !currentAdmin.allowedFeatures ||
            !currentAdmin.allowedFeatures.includes(requiredFeature)
        ) {
            res.status(ResponseCode.AUTH_ERROR).json({
                status: false,
                message: `Access denied. You don't have permission to access ${requiredFeature}`
            });
            return;
        }

        next();
    };
};

// Middleware to check multiple feature permissions (admin needs at least one)
export const anyFeaturePermissionMiddleware = (requiredFeatures: AdminFeatureType[]) => {
    return (req: Request, res: Response<Res>, next: NextFunction): void => {
        const currentAdmin = req.User;

        if (!currentAdmin) {
            res.status(ResponseCode.AUTH_ERROR).json({
                status: false,
                message: 'Authentication required'
            });
            return;
        }

        // Super admin has all features
        if (currentAdmin.adminType === 'super-admin') {
            next();
            return;
        }

        // Check if admin has at least one of the required features
        const hasAnyFeature = requiredFeatures.some(
            (feature) =>
                currentAdmin.allowedFeatures && currentAdmin.allowedFeatures.includes(feature)
        );

        if (!hasAnyFeature) {
            res.status(ResponseCode.AUTH_ERROR).json({
                status: false,
                message: `Access denied. You need at least one of these permissions: ${requiredFeatures.join(
                    ', '
                )}`
            });
            return;
        }

        next();
    };
};

// Middleware to check multiple feature permissions (admin needs all)
export const allFeaturePermissionMiddleware = (requiredFeatures: AdminFeatureType[]) => {
    return (req: Request, res: Response<Res>, next: NextFunction): void => {
        const currentAdmin = req.User;

        if (!currentAdmin) {
            res.status(ResponseCode.AUTH_ERROR).json({
                status: false,
                message: 'Authentication required'
            });
            return;
        }

        // Super admin has all features
        if (currentAdmin.adminType === 'super-admin') {
            next();
            return;
        }

        // Check if admin has all required features
        const hasAllFeatures = requiredFeatures.every(
            (feature) =>
                currentAdmin.allowedFeatures && currentAdmin.allowedFeatures.includes(feature)
        );

        if (!hasAllFeatures) {
            res.status(ResponseCode.AUTH_ERROR).json({
                status: false,
                message: `Access denied. You need all these permissions: ${requiredFeatures.join(
                    ', '
                )}`
            });
            return;
        }

        next();
    };
};

// Middleware to validate admin is active
export const activeAdminMiddleware = async (
    req: Request,
    res: Response<Res>,
    next: NextFunction
): Promise<void> => {
    const currentAdmin = req.User;

    if (!currentAdmin) {
        res.status(ResponseCode.AUTH_ERROR).json({
            status: false,
            message: 'Authentication required'
        });
        return;
    }

    try {
        const admin = await AdminModel.findById(currentAdmin._id);

        if (!admin) {
            res.status(ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'Admin not found'
            });
            return;
        }

        if (!admin.isActive) {
            res.status(ResponseCode.AUTH_ERROR).json({
                status: false,
                message: 'Account is deactivated. Please contact Super Admin.'
            });
            return;
        }

        if (admin.status === 'suspended') {
            res.status(ResponseCode.AUTH_ERROR).json({
                status: false,
                message: 'Account is suspended. Please contact Super Admin.'
            });
            return;
        }

        next();
    } catch (error) {
        res.status(ResponseCode.SERVER_ERROR).json({
            status: false,
            message: 'Server error'
        });
    }
};

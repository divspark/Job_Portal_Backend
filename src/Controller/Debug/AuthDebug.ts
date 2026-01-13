import { Request, Response } from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';
import { Res } from '../../Lib/DataTypes/Common';
import { ResponseCode } from '../../Lib/Utils/ResponseCode';

export const debugToken = (
    req: Request,
    res: Response<Res<any>>
): void => {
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

        const decrypted = jwt.verify(token, process.env.JWT_SECRET ?? '') as JwtPayload;
        
        res.status(ResponseCode.SUCCESS).json({
            status: true,
            message: 'Token debug successful',
            data: {
                decoded: decrypted,
                path: req.path,
                pathParts: req.path.split('/'),
                role: req.path.split('/')[1],
                jwtSecret: process.env.JWT_SECRET ? 'Set' : 'Not Set'
            }
        });
    } catch (error: any) {
        res.status(ResponseCode.AUTH_ERROR).json({
            status: false,
            message: 'Token verification failed',
            error: error.message
        });
    }
};

export default { debugToken };

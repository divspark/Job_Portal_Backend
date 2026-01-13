"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.middleware = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const ResponseCode_1 = require("./ResponseCode");
const middleware = (req, res, next) => {
    var _a;
    const authHeader = req.headers.authorization;
    // Extract role from the original URL path
    // Remove /api/v1 prefix if present and get the role
    let role = '';
    const originalPath = req.originalUrl || req.path;
    const pathWithoutApi = originalPath.replace(/^\/api\/v1/, '');
    const pathParts = pathWithoutApi.split('/').filter(part => part !== '');
    // Look for role in the path - it should be one of our known roles
    const knownRoles = ['trainer', 'jobseeker', 'recruiter', 'corporate', 'admin', 'super-admin', 'referee'];
    role = pathParts.find(part => knownRoles.includes(part)) || '';
    // If no role found in path, check if this is a generic route that allows any authenticated user
    const genericRoutes = ['applications', 'approvals', 'notifications'];
    const isGenericRoute = pathParts.some(part => genericRoutes.includes(part));
    // Debug logging (remove in production)
    // console.log('Middleware Debug:', {
    //     originalUrl: req.originalUrl,
    //     path: req.path,
    //     baseUrl: req.baseUrl,
    //     pathWithoutApi: pathWithoutApi,
    //     pathParts: pathParts,
    //     extractedRole: role,
    //     isGenericRoute: isGenericRoute
    // });
    if (!authHeader) {
        res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
            status: false,
            message: 'No credentials sent!'
        });
    }
    else {
        try {
            // Extract token from "Bearer <token>"
            const token = authHeader.split(' ')[1];
            if (!token) {
                res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
                    status: false,
                    message: 'Invalid token format'
                });
                return;
            }
            const decrypted = jsonwebtoken_1.default.verify(token, (_a = process.env.JWT_SECRET) !== null && _a !== void 0 ? _a : '', { ignoreExpiration: true });
            // Type check to ensure decrypted is a JwtPayload object, not a string
            if (typeof decrypted === 'string') {
                res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
                    status: false,
                    message: 'Invalid token format'
                });
                return;
            }
            // Debug logging for JWT
            console.log('JWT Debug:', {
                decrypted: decrypted,
                extractedRole: role,
                path: req.path
            });
            // Handle different role mappings for multi-stage signup
            let expectedRole = role;
            if (role === 'jobseeker')
                expectedRole = 'jobseeker';
            else if (role === 'trainer')
                expectedRole = 'trainer';
            else if (role === 'referee')
                expectedRole = 'referee';
            else if (role === 'admin')
                expectedRole = 'admin';
            else if (role === 'super-admin')
                expectedRole = 'super-admin';
            else if (role === 'corporate')
                expectedRole = 'corporate';
            else if (role === 'recruiter')
                expectedRole = 'recruiter';
            // Handle different JWT token structures
            const userRole = decrypted.role || decrypted.adminType || decrypted.userType;
            // Debug logging for notifications route
            if (req.path.includes('notifications')) {
                console.log('Notifications Debug:', {
                    decrypted: decrypted,
                    userRole: userRole,
                    expectedRole: expectedRole,
                    isGenericRoute: isGenericRoute,
                    path: req.path
                });
            }
            // Allow admin and super-admin to access each other's routes
            const isAdminAccess = (expectedRole === 'admin' || expectedRole === 'super-admin') &&
                (userRole === 'admin' || userRole === 'super-admin');
            // For generic routes (applications, approvals, notifications), allow any authenticated user
            if (isGenericRoute) {
                // Allow any authenticated user to access generic routes
                // No role validation needed
            }
            else if (expectedRole && userRole !== expectedRole && !isAdminAccess) {
                res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
                    status: false,
                    message: `Invalid token for this role. Expected: ${expectedRole}, Got: ${userRole}, Path: ${req.path}`
                });
                return;
            }
            // If no expected role and not a generic route, this shouldn't happen
            // But only if we actually have a role-based route
            if (!expectedRole && !isGenericRoute && role) {
                res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
                    status: false,
                    message: `No role specified for this route. Path: ${req.path}`
                });
                return;
            }
            req.User = {
                _id: decrypted._id,
                email: decrypted.email,
                role: userRole
            };
            next();
        }
        catch (error) {
            console.log('Auth error:', error);
            res.status(ResponseCode_1.ResponseCode.AUTH_ERROR).json({
                status: false,
                message: 'Auth error!'
            });
        }
    }
};
exports.middleware = middleware;

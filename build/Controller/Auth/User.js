"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const User_1 = __importDefault(require("../../Model/User"));
const password_hash_1 = __importDefault(require("password-hash"));
const mongoose_1 = __importDefault(require("mongoose"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const ErrorHandler_1 = require("../../Lib/Utils/ErrorHandler");
const ResponseCode_1 = require("../../Lib/Utils/ResponseCode");
const createToken = (data) => {
    var _a;
    return jsonwebtoken_1.default.sign(data, (_a = process.env.JWT_SECRET) !== null && _a !== void 0 ? _a : '', { expiresIn: '24h' });
};
const login = (req, res) => {
    const { email, password } = req.body;
    User_1.default.findOne({ email })
        .then((result) => {
        if (result && result.comparePassword && result.comparePassword(password)) {
            const response = {
                data: {
                    token: createToken({ _id: result._id, email: result.email, role: result.role }),
                },
                status: true,
                message: 'Success'
            };
            res.status(ResponseCode_1.ResponseCode.SUCCESS).json(response);
        }
        else {
            res.status(ResponseCode_1.ResponseCode.NOT_FOUND_ERROR).json({
                status: false,
                message: 'No admin found'
            });
        }
    })
        .catch((error) => {
        (0, ErrorHandler_1.dbError)(error, res);
    });
};
const register = (req, res) => {
    (0, ErrorHandler_1.InputValidator)(req.body, {
        email: 'required|email',
        password: 'required|minLength:6',
        firstName: 'required',
        lastName: 'required',
        role: 'required|in:user,admin,recruiter,super-admin'
    })
        .then(() => {
        //*check if the user is already in the database
        User_1.default.findOne({ email: req.body.email }).then((result) => {
            if (result) {
                res.status(ResponseCode_1.ResponseCode.DUPLICATE_KEY_ERROR).json({
                    status: false,
                    message: 'User already exists'
                });
                return;
            }
            const _id = new mongoose_1.default.Types.ObjectId();
            const userData = Object.assign(Object.assign({}, req.body), { password: password_hash_1.default.generate(req.body.password, { saltLength: 10 }), token: createToken({ _id, email: req.body.email, role: req.body.role }), _id, role: req.body.role });
            const userModel = new User_1.default(userData);
            userModel
                .save()
                .then(() => {
                const response = {
                    data: {
                        token: userData.token
                    },
                    status: true,
                    message: 'Success'
                };
                res.status(ResponseCode_1.ResponseCode.SUCCESS).json(response);
            })
                .catch((error) => {
                (0, ErrorHandler_1.dbError)(error, res);
            });
        });
    })
        .catch((error) => {
        res.status(ResponseCode_1.ResponseCode.VALIDATION_ERROR).json({
            status: false,
            message: error
        });
    });
};
const UserAuthController = {
    login,
    register
};
exports.default = UserAuthController;

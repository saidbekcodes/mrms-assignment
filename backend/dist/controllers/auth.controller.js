"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getMe = exports.login = void 0;
const bcrypt = __importStar(require("bcryptjs"));
const jwt = __importStar(require("jsonwebtoken"));
const db_1 = __importDefault(require("../config/db"));
const auth_validator_1 = require("../validators/auth.validator");
const app_error_1 = require("../utils/app-error");
const login = async (req, res, next) => {
    try {
        const validatedData = auth_validator_1.loginSchema.parse(req.body);
        const user = await db_1.default.user.findUnique({
            where: { email: validatedData.email },
        });
        if (!user) {
            throw new app_error_1.AppError('Invalid email or password', 401);
        }
        const isPasswordMatch = await bcrypt.compare(validatedData.password, user.password);
        if (!isPasswordMatch) {
            throw new app_error_1.AppError('Invalid email or password', 401);
        }
        const jwtSecret = process.env.JWT_SECRET || 'caretrack-mrms-super-secret-key-development-2026';
        const jwtExpiresIn = process.env.JWT_EXPIRES_IN || '8h';
        const token = jwt.sign({ id: user.id, email: user.email }, jwtSecret, { expiresIn: jwtExpiresIn });
        res.status(200).json({
            success: true,
            message: 'Login successful',
            token,
            user: {
                id: user.id,
                email: user.email,
                fullName: user.fullName,
                role: user.role,
            },
        });
    }
    catch (error) {
        next(error);
    }
};
exports.login = login;
const getMe = async (req, res, next) => {
    try {
        if (!req.user) {
            throw new app_error_1.AppError('Not authenticated', 401);
        }
        res.status(200).json({
            success: true,
            user: req.user,
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getMe = getMe;

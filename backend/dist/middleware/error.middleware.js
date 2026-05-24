"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = void 0;
const zod_1 = require("zod");
const app_error_1 = require("../utils/app-error");
const errorHandler = (err, req, res, next) => {
    // Console logging for developers
    if (process.env.NODE_ENV !== 'test') {
        console.error('Error Details:', err);
    }
    // Handle Custom Operational AppError
    if (err instanceof app_error_1.AppError) {
        res.status(err.statusCode).json({
            success: false,
            message: err.message,
        });
        return;
    }
    // Handle Zod Schema Validation Error
    if (err instanceof zod_1.ZodError) {
        res.status(400).json({
            success: false,
            message: 'Validation failed',
            errors: err.errors.map((e) => ({
                field: e.path.join('.'),
                message: e.message,
            })),
        });
        return;
    }
    // Handle Prisma Unique Constraint Errors (P2002)
    if (err.code === 'P2002') {
        const targets = err.meta?.target || [];
        res.status(409).json({
            success: false,
            message: `A record with this ${targets.join(', ')} already exists.`,
        });
        return;
    }
    // Handle Prisma Record Not Found Errors (P2025)
    if (err.code === 'P2025') {
        res.status(404).json({
            success: false,
            message: err.meta?.cause || 'Record not found',
        });
        return;
    }
    // Handle Database Connection Errors or similar (e.g. Prisma initialization)
    if (err.name === 'PrismaClientInitializationError') {
        res.status(503).json({
            success: false,
            message: 'Database service is temporarily unavailable.',
        });
        return;
    }
    // Handle Default Server Error (500)
    res.status(500).json({
        success: false,
        message: 'Internal server error',
    });
};
exports.errorHandler = errorHandler;

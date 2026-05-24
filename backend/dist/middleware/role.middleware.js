"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireRoles = void 0;
const app_error_1 = require("../utils/app-error");
const requireRoles = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            next(new app_error_1.AppError('User not authenticated', 401));
            return;
        }
        if (!allowedRoles.includes(req.user.role)) {
            next(new app_error_1.AppError('Forbidden: You do not have permission to access this resource', 403));
            return;
        }
        next();
    };
};
exports.requireRoles = requireRoles;

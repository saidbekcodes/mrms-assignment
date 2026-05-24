import { Request, Response, NextFunction } from 'express';
import { Role } from '@prisma/client';
import { AppError } from '../utils/app-error';

export const requireRoles = (...allowedRoles: Role[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!(req as any).user) {
      next(new AppError('User not authenticated', 401));
      return;
    }

    if (!allowedRoles.includes((req as any).user.role)) {
      next(new AppError('Forbidden: You do not have permission to access this resource', 403));
      return;
    }

    next();
  };
};

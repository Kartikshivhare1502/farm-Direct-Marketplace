import type { Request, Response, NextFunction } from "express";
import type { UserRole } from "../models/User.js";
import { UnauthorizedError, ForbiddenError } from "../utils/errors.js";

export const requireRole = (...roles: UserRole[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new UnauthorizedError("Authentication required"));
    }

    if (!roles.includes(req.user.role)) {
      return next(
        new ForbiddenError(
          `Access denied. Required role: ${roles.join(" or ")}`,
        ),
      );
    }

    next();
  };
};

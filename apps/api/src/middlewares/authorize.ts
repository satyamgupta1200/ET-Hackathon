import { Response, NextFunction } from "express";
import { UserRole } from "shared-types";
import { AppError } from "../utils/AppError.js";
import { AuthenticatedRequest } from "./types.js";

export function authorize(...allowedRoles: UserRole[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new AppError("Authentication required.", 401));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(new AppError("Forbidden. Insufficient permissions.", 403));
    }

    next();
  };
}

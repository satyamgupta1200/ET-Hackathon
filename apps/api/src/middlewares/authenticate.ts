import { Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";
import { AuthenticatedRequest } from "./types.js";

interface AccessPayload {
  userId: string;
  email: string;
  role: string;
}

export function authenticate(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next(new AppError("Access denied. No token provided.", 401));
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET) as AccessPayload;
    req.user = {
      id: decoded.userId,
      email: decoded.email,
      role: decoded.role as any,
    };
    next();
  } catch (err) {
    next(new AppError("Invalid or expired access token.", 401));
  }
}

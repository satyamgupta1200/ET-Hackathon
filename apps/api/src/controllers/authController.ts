import { Response, NextFunction, RequestHandler } from "express";
import bcrypt from "bcryptjs";
import { User } from "../models/User.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { AuthenticatedRequest } from "../middlewares/types.js";
import {
  generateAccessToken,
  generateRefreshToken,
  hashToken,
  verifyRefreshToken
} from "../services/tokenService.js";

const COOKIE_NAME = "refreshToken";

function setRefreshCookie(res: Response, token: string) {
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
  });
}

export const register: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { email, password, name, role } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return next(new AppError("User with this email already exists", 400));
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const newUser = await User.create({
    email,
    passwordHash,
    name,
    role: role || "WORKER"
  });

  const payload = { userId: newUser._id.toString(), email: newUser.email, role: newUser.role };
  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRefreshToken(payload);

  const refreshTokenHash = await hashToken(refreshToken);
  newUser.refreshTokenHash = refreshTokenHash;
  await newUser.save();

  setRefreshCookie(res, refreshToken);

  res.status(201).json({
    success: true,
    data: {
      accessToken,
      user: {
        id: newUser._id,
        email: newUser.email,
        name: newUser.name,
        role: newUser.role
      }
    }
  });
});

export const login: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if (!user) {
    return next(new AppError("Invalid email or password", 401));
  }

  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
  if (!isPasswordValid) {
    return next(new AppError("Invalid email or password", 401));
  }

  const payload = { userId: user._id.toString(), email: user.email, role: user.role };
  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRefreshToken(payload);

  const refreshTokenHash = await hashToken(refreshToken);
  user.refreshTokenHash = refreshTokenHash;
  await user.save();

  setRefreshCookie(res, refreshToken);

  // Log successful login audit log
  const { logAudit } = await import("../utils/auditLogger.js");
  logAudit({
    actorId: user._id.toString(),
    action: "LOGIN",
    entityType: "User",
    entityId: user._id.toString(),
    after: { email: user.email, name: user.name, role: user.role },
    ipAddress: req.ip
  }).catch(e => console.error("Audit log error:", e));

  res.status(200).json({
    success: true,
    data: {
      accessToken,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role
      }
    }
  });
});

export const refresh: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const refreshToken = req.cookies?.[COOKIE_NAME] || req.body?.refreshToken;
  if (!refreshToken) {
    return next(new AppError("No refresh token provided", 401));
  }

  const decoded = await verifyRefreshToken(refreshToken);
  const user = await User.findById(decoded.userId);
  if (!user || !user.refreshTokenHash) {
    return next(new AppError("Token invalid or expired", 401));
  }

  const isMatch = await bcrypt.compare(refreshToken, user.refreshTokenHash);
  if (!isMatch) {
    user.refreshTokenHash = undefined;
    await user.save();
    res.clearCookie(COOKIE_NAME);
    return next(new AppError("Token compromised or invalid", 401));
  }

  const payload = { userId: user._id.toString(), email: user.email, role: user.role };
  const newAccessToken = generateAccessToken(payload);
  const newRefreshToken = generateRefreshToken(payload);

  const newRefreshTokenHash = await hashToken(newRefreshToken);
  user.refreshTokenHash = newRefreshTokenHash;
  await user.save();

  setRefreshCookie(res, newRefreshToken);

  res.status(200).json({
    success: true,
    data: {
      accessToken: newAccessToken
    }
  });
});

export const logout: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const refreshToken = req.cookies?.[COOKIE_NAME];
  if (refreshToken) {
    try {
      const decoded = await verifyRefreshToken(refreshToken);
      const user = await User.findById(decoded.userId);
      if (user) {
        user.refreshTokenHash = undefined;
        await user.save();
      }
    } catch (err) {
      // Ignore token verification errors during logout
    }
  }

  res.clearCookie(COOKIE_NAME);
  res.status(200).json({
    success: true,
    data: {
      message: "Logged out successfully"
    }
  });
});

export const me: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  if (!req.user) {
    return next(new AppError("Authentication required", 401));
  }

  const user = await User.findById(req.user.id).select("-passwordHash -refreshTokenHash");
  if (!user) {
    return next(new AppError("User not found", 404));
  }

  res.status(200).json({
    success: true,
    data: {
      user
    }
  });
});

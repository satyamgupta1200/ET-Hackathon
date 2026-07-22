import { Response, NextFunction, RequestHandler } from "express";
import bcrypt from "bcryptjs";
import { User } from "../models/User.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { AuthenticatedRequest } from "../middlewares/types.js";
import { logAudit } from "../utils/auditLogger.js";

export const getAllUsers: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  const search = (req.query.search as string) || "";

  const query: any = { isArchived: false };
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } }
    ];
  }

  const users = await User.find(query)
    .select("-passwordHash -refreshTokenHash")
    .skip((page - 1) * limit)
    .limit(limit);

  const total = await User.countDocuments(query);

  res.status(200).json({
    success: true,
    data: {
      users,
      total,
      page,
      pages: Math.ceil(total / limit)
    }
  });
});

export const getUserById: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const user = await User.findById(req.params.id).select("-passwordHash -refreshTokenHash");
  if (!user || user.isArchived) {
    return next(new AppError("User not found", 404));
  }
  res.status(200).json({ success: true, data: user });
});

export const updateUser: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const user = await User.findById(req.params.id);
  if (!user || user.isArchived) {
    return next(new AppError("User not found", 404));
  }

  const before = user.toObject();
  const { name, email } = req.body;
  if (name) user.name = name;
  if (email) user.email = email;

  await user.save();

  res.status(200).json({ success: true, data: user });
});

export const updateUserRole: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const user = await User.findById(req.params.id);
  if (!user || user.isArchived) {
    return next(new AppError("User not found", 404));
  }

  const before = user.toObject();
  const { role } = req.body;
  if (!role) {
    return next(new AppError("Role is required", 400));
  }

  user.role = role;
  await user.save();

  // Audit Log required for user role change
  await logAudit({
    actorId: req.user!.id,
    action: "ROLE_CHANGE",
    entityType: "User",
    entityId: user._id.toString(),
    before: { role: before.role },
    after: { role: user.role },
    ipAddress: req.ip
  });

  res.status(200).json({ success: true, data: user });
});

export const deactivateUser: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const user = await User.findById(req.params.id);
  if (!user || user.isArchived) {
    return next(new AppError("User not found", 404));
  }

  user.isActive = false;
  await user.save();

  res.status(200).json({ success: true, data: { message: "User deactivated successfully" } });
});

export const updateMe: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const user = await User.findById(req.user!.id);
  if (!user) return next(new AppError("User not found", 404));

  const { name, email } = req.body;
  if (name) user.name = name;
  if (email) user.email = email;

  await user.save();
  res.status(200).json({ success: true, data: user });
});

export const updateMyPassword: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) {
    return next(new AppError("Current and new passwords are required", 400));
  }

  const user = await User.findById(req.user!.id);
  if (!user) return next(new AppError("User not found", 404));

  const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!isMatch) {
    return next(new AppError("Incorrect current password", 400));
  }

  user.passwordHash = await bcrypt.hash(newPassword, 12);
  await user.save();

  res.status(200).json({ success: true, data: { message: "Password updated successfully" } });
});

export const updateMyNotificationPreferences: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const user = await User.findById(req.user!.id);
  if (!user) return next(new AppError("User not found", 404));

  const { preferences } = req.body;
  if (preferences) {
    user.notificationPreferences = preferences;
  }

  await user.save();
  res.status(200).json({ success: true, data: user });
});

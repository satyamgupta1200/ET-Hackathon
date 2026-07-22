import { Response, NextFunction, RequestHandler } from "express";
import { ScadaSnapshot } from "../models/ScadaSnapshot.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { AuthenticatedRequest } from "../middlewares/types.js";

export const postSnapshot: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { zones } = req.body;
  if (!zones) {
    return next(new AppError("Zones snapshot data is required", 400));
  }

  const snapshot = await ScadaSnapshot.create({
    timestamp: new Date(),
    zones
  });

  res.status(201).json({ success: true, data: snapshot });
});

export const getLatestSnapshot: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const latest = await ScadaSnapshot.findOne({ isArchived: false }).sort({ timestamp: -1 });
  if (!latest) {
    return next(new AppError("No SCADA snapshot found", 404));
  }
  res.status(200).json({ success: true, data: latest });
});

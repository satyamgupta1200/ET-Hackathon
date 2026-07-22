import { Response, NextFunction, RequestHandler } from "express";
import { Zone } from "../models/Zone.js";
import { Worker } from "../models/Worker.js";
import { Sensor } from "../models/Sensor.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { AuthenticatedRequest } from "../middlewares/types.js";

export const getZones: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const zones = await Zone.find({ isArchived: false });
  res.status(200).json({ success: true, data: zones });
});

export const getZoneById: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const zone = await Zone.findById(req.params.id);
  if (!zone || zone.isArchived) {
    return next(new AppError("Zone not found", 404));
  }
  res.status(200).json({ success: true, data: zone });
});

export const createZone: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { name, coordinates, riskWeight, requiresMask, isRestricted } = req.body;

  const zone = await Zone.create({
    name,
    coordinates,
    riskWeight,
    requiresMask,
    isRestricted
  });

  res.status(201).json({ success: true, data: zone });
});

export const updateZone: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const zone = await Zone.findById(req.params.id);
  if (!zone || zone.isArchived) {
    return next(new AppError("Zone not found", 404));
  }

  const { name, coordinates, riskWeight, requiresMask, isRestricted } = req.body;
  if (name !== undefined) zone.name = name;
  if (coordinates !== undefined) zone.coordinates = coordinates;
  if (riskWeight !== undefined) zone.riskWeight = riskWeight;
  if (requiresMask !== undefined) zone.requiresMask = requiresMask;
  if (isRestricted !== undefined) zone.isRestricted = isRestricted;

  await zone.save();
  res.status(200).json({ success: true, data: zone });
});

export const deleteZone: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const zoneId = req.params.id;
  const zone = await Zone.findById(zoneId);
  if (!zone || zone.isArchived) {
    return next(new AppError("Zone not found", 404));
  }

  // Check active workers in the zone
  const activeWorkers = await Worker.find({ zoneId, isArchived: false });
  // Check active sensors in the zone
  const activeSensors = await Sensor.find({ zoneId, isArchived: false });

  if (activeWorkers.length > 0 || activeSensors.length > 0) {
    const workerNames = activeWorkers.map((w) => w.name).join(", ");
    const sensorIds = activeSensors.map((s) => s.sensorId).join(", ");
    return res.status(409).json({
      success: false,
      error: {
        code: 409,
        message: `Cannot delete zone. Dependent active assets exist. Workers: [${workerNames || "None"}]. Sensors: [${sensorIds || "None"}].`
      }
    });
  }

  zone.isArchived = true;
  await zone.save();

  res.status(200).json({ success: true, data: { message: "Zone soft deleted successfully" } });
});

import { Response, NextFunction, RequestHandler } from "express";
import { Worker } from "../models/Worker.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { AuthenticatedRequest } from "../middlewares/types.js";
import { logAudit } from "../utils/auditLogger.js";

export const getWorkers: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  const { zone, compliance, trade } = req.query;

  const query: any = { isArchived: false };
  if (zone) query.zoneId = zone;
  if (compliance) query.ppeComplianceStatus = compliance;
  if (trade) query.trade = { $regex: trade, $options: "i" };

  const workers = await Worker.find(query)
    .populate("zoneId")
    .skip((page - 1) * limit)
    .limit(limit);

  const total = await Worker.countDocuments(query);

  res.status(200).json({
    success: true,
    data: {
      workers,
      total,
      page,
      pages: Math.ceil(total / limit)
    }
  });
});

export const getWorkerById: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const worker = await Worker.findById(req.params.id).populate("zoneId");
  if (!worker || worker.isArchived) {
    return next(new AppError("Worker not found", 404));
  }
  res.status(200).json({ success: true, data: worker });
});

export const createWorker: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { name, employeeId, trade, zoneId, certifications, ppeComplianceStatus } = req.body;

  const existing = await Worker.findOne({ employeeId });
  if (existing) {
    return next(new AppError("Worker with this employeeId already exists", 400));
  }

  const worker = await Worker.create({
    name,
    employeeId,
    trade,
    zoneId,
    certifications,
    ppeComplianceStatus: ppeComplianceStatus || "UNKNOWN"
  });

  res.status(201).json({ success: true, data: worker });
});

export const updateWorker: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const worker = await Worker.findById(req.params.id);
  if (!worker || worker.isArchived) {
    return next(new AppError("Worker not found", 404));
  }

  const { name, trade, zoneId, certifications, ppeComplianceStatus, isActive } = req.body;
  if (name !== undefined) worker.name = name;
  if (trade !== undefined) worker.trade = trade;
  if (zoneId !== undefined) worker.zoneId = zoneId;
  if (certifications !== undefined) worker.certifications = certifications;
  if (ppeComplianceStatus !== undefined) worker.ppeComplianceStatus = ppeComplianceStatus;
  if (isActive !== undefined) worker.isActive = isActive;

  await worker.save();
  res.status(200).json({ success: true, data: worker });
});

export const updateWorkerLocation: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const worker = await Worker.findById(req.params.id);
  if (!worker || worker.isArchived) {
    return next(new AppError("Worker not found", 404));
  }

  const { zoneId } = req.body;
  worker.currentLocation = {
    zoneId,
    updatedAt: new Date()
  };
  worker.zoneId = zoneId;

  await worker.save();
  res.status(200).json({ success: true, data: worker });
});

export const deleteWorker: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const worker = await Worker.findById(req.params.id);
  if (!worker || worker.isArchived) {
    return next(new AppError("Worker not found", 404));
  }

  const before = worker.toObject();
  worker.isArchived = true;
  await worker.save();

  // Audit Log required for worker delete
  await logAudit({
    actorId: req.user!.id,
    action: "DELETE_WORKER",
    entityType: "Worker",
    entityId: worker._id.toString(),
    before,
    after: worker.toObject(),
    ipAddress: req.ip
  });

  res.status(200).json({ success: true, data: { message: "Worker soft deleted successfully" } });
});

import { Response, NextFunction, RequestHandler } from "express";
import { Machine, MachineStatus } from "../models/Machine.js";
import { MaintenanceLog } from "../models/MaintenanceLog.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { AuthenticatedRequest } from "../middlewares/types.js";
import mongoose from "mongoose";

export const getMachines: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const machines = await Machine.find({ isArchived: false }).populate("zoneId");
  res.status(200).json({ success: true, data: machines });
});

export const getMachineById: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const machine = await Machine.findById(req.params.id).populate("zoneId");
  if (!machine || machine.isArchived) {
    return next(new AppError("Machine not found", 404));
  }
  res.status(200).json({ success: true, data: machine });
});

export const createMachine: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { name, zoneId, type, lastMaintenanceDate, maintenanceIntervalDays, status, linkedSensors } = req.body;

  const machine = await Machine.create({
    name,
    zoneId,
    type,
    lastMaintenanceDate,
    maintenanceIntervalDays,
    status: status || MachineStatus.OPERATIONAL,
    linkedSensors
  });

  res.status(201).json({ success: true, data: machine });
});

export const updateMachine: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const machine = await Machine.findById(req.params.id);
  if (!machine || machine.isArchived) {
    return next(new AppError("Machine not found", 404));
  }

  const { name, zoneId, type, maintenanceIntervalDays, status, linkedSensors } = req.body;
  if (name !== undefined) machine.name = name;
  if (zoneId !== undefined) machine.zoneId = zoneId;
  if (type !== undefined) machine.type = type;
  if (maintenanceIntervalDays !== undefined) machine.maintenanceIntervalDays = maintenanceIntervalDays;
  if (status !== undefined) machine.status = status;
  if (linkedSensors !== undefined) machine.linkedSensors = linkedSensors;

  await machine.save();
  res.status(200).json({ success: true, data: machine });
});

export const deleteMachine: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const machine = await Machine.findById(req.params.id);
  if (!machine || machine.isArchived) {
    return next(new AppError("Machine not found", 404));
  }

  machine.isArchived = true;
  await machine.save();

  res.status(200).json({ success: true, data: { message: "Machine soft deleted successfully" } });
});

export const getMaintenanceLogs: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const machineId = req.params.id;
  const logs = await MaintenanceLog.find({ machineId, isArchived: false }).populate("performedBy");
  res.status(200).json({ success: true, data: logs });
});

export const addMaintenanceLog: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const machineId = req.params.id;
  const { date, notes } = req.body;

  const machine = await Machine.findById(machineId);
  if (!machine || machine.isArchived) {
    return next(new AppError("Machine not found", 404));
  }

  const maintenanceDate = date ? new Date(date) : new Date();
  const nextDueDate = new Date(maintenanceDate);
  nextDueDate.setDate(nextDueDate.getDate() + machine.maintenanceIntervalDays);

  const log = await MaintenanceLog.create({
    machineId: machine._id,
    performedBy: new mongoose.Types.ObjectId(req.user!.id),
    date: maintenanceDate,
    notes,
    nextDueDate
  });

  // Auto update machine lastMaintenanceDate and reset status to OPERATIONAL
  machine.lastMaintenanceDate = maintenanceDate;
  machine.status = MachineStatus.OPERATIONAL;
  await machine.save();

  res.status(201).json({ success: true, data: log });
});

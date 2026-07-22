import { Response, NextFunction, RequestHandler } from "express";
import mongoose from "mongoose";
import { AuditLog } from "../models/AuditLog.js";
import { Sensor } from "../models/Sensor.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { AuthenticatedRequest } from "../middlewares/types.js";
import { sensorSimulator } from "../simulator/sensorSimulator.js";
import { getIO } from "../sockets/index.js";
import { riskEngineClient } from "../services/riskEngineClient.js";

// Global thresholds configuration cache in memory
let globalThresholds = {
  warning: 50,
  critical: 80
};

export const getThresholds: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  res.status(200).json({ success: true, data: globalThresholds });
});

export const updateThresholds: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { warning, critical } = req.body;
  
  if (warning >= critical) {
    return next(new AppError("Warning threshold must be strictly less than critical threshold", 400));
  }

  globalThresholds = { warning, critical };

  res.status(200).json({ success: true, data: globalThresholds });
});

export const getAuditLogs: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;
  const { actor, action, from, to } = req.query;

  const query: any = {};
  if (actor) query.actorId = actor;
  if (action) query.action = action;
  if (from || to) {
    query.timestamp = {};
    if (from) query.timestamp.$gte = new Date(from as string);
    if (to) query.timestamp.$lte = new Date(to as string);
  }

  const logs = await AuditLog.find(query)
    .populate("actorId", "name email role")
    .sort({ timestamp: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  const total = await AuditLog.countDocuments(query);

  res.status(200).json({
    success: true,
    data: {
      logs,
      total,
      page,
      pages: Math.ceil(total / limit)
    }
  });
});

export const getSystemHealth: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const dbConnected = mongoose.connection.readyState === 1;

  let aiEngineHealthy = false;
  try {
    const aiHealth = await riskEngineClient.getCurrentRisk();
    if (aiHealth) aiEngineHealthy = true;
  } catch (err) {
    // Healthy evaluates to false
  }

  let connectionCount = 0;
  try {
    const io = getIO();
    connectionCount = io.engine.clientsCount;
  } catch (err) {
    // Sockets not initialized
  }

  res.status(200).json({
    success: true,
    data: {
      database: dbConnected ? "healthy" : "disconnected",
      aiEngine: aiEngineHealthy ? "healthy" : "unreachable",
      socketConnections: connectionCount
    }
  });
});

export const startSimulator: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const started = await sensorSimulator.start();
  res.status(200).json({
    success: true,
    data: {
      running: started,
      message: started ? "Simulator started successfully" : "Simulator is already running"
    }
  });
});

export const stopSimulator: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const stopped = sensorSimulator.stop();
  res.status(200).json({
    success: true,
    data: {
      running: !stopped,
      message: stopped ? "Simulator stopped successfully" : "Simulator was not running"
    }
  });
});

export const triggerScenario: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { scenario } = req.body;
  if (!scenario) {
    return next(new AppError("Scenario name is required", 400));
  }

  const success = await sensorSimulator.triggerScenario(scenario);
  if (!success) {
    return next(new AppError(`Scenario ${scenario} could not be triggered.`, 400));
  }

  res.status(200).json({
    success: true,
    data: {
      message: `Scenario ${scenario} injected successfully.`
    }
  });
});

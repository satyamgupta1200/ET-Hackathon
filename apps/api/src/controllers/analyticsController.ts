import { Response, NextFunction, RequestHandler } from "express";
import { Alert } from "../models/Alert.js";
import { AlertStatus } from "../models/Alert.js";
import { Worker } from "../models/Worker.js";
import { Permit } from "../models/Permit.js";
import { PermitStatus } from "shared-types";
import { Incident } from "../models/Incident.js";
import { Violation } from "../models/Violation.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { AuthenticatedRequest } from "../middlewares/types.js";
import { riskEngineClient } from "../services/riskEngineClient.js";

export const getDashboardSummary: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const activeAlerts = await Alert.countDocuments({ status: AlertStatus.NEW, isArchived: false });
  const workersOnSite = await Worker.countDocuments({ isActive: true, isArchived: false });
  const openPermits = await Permit.countDocuments({ status: PermitStatus.APPROVED, isArchived: false });

  // Overall Risk Score fetched via AI Engine client
  const riskData = await riskEngineClient.getCurrentRisk();
  const overallRiskScore = riskData?.overallRiskScore || 15.0;

  res.status(200).json({
    success: true,
    data: {
      activeAlerts,
      workersOnSite,
      openPermits,
      overallRiskScore
    }
  });
});

export const getRiskTrend: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  // Return mock/simple trend for dashboard chart UI
  const range = (req.query.range as string) || "7d";
  const points = range === "30d" ? 30 : 7;
  const trend = Array.from({ length: points }, (_, i) => ({
    date: new Date(Date.now() - (points - i) * 24 * 60 * 60 * 1000).toLocaleDateString(),
    score: parseFloat((Math.random() * 10 + 5).toFixed(1))
  }));

  res.status(200).json({ success: true, data: { trend } });
});

export const getViolationBreakdown: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const breakdown = await Violation.aggregate([
    { $match: { isArchived: false } },
    { $group: { _id: "$violationType", count: { $sum: 1 } } },
    { $project: { type: "$_id", count: 1, _id: 0 } }
  ]);

  res.status(200).json({ success: true, data: { breakdown } });
});

export const getIncidentFrequency: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const frequency = await Incident.aggregate([
    { $match: { isArchived: false } },
    { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, count: { $sum: 1 } } },
    { $sort: { _id: 1 } },
    { $project: { date: "$_id", count: 1, _id: 0 } }
  ]);

  res.status(200).json({ success: true, data: { frequency } });
});

export const getSensorAnomalies: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  // Aggregate unacknowledged alerts as proxy for anomalies
  const anomalies = await Alert.aggregate([
    { $match: { status: AlertStatus.NEW, isArchived: false } },
    { $group: { _id: "$sourceRef", count: { $sum: 1 } } },
    { $project: { sensorId: "$_id", anomalyCount: 1, _id: 0 } }
  ]);

  res.status(200).json({ success: true, data: { anomalies } });
});

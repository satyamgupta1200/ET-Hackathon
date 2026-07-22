import { Response, NextFunction, RequestHandler } from "express";
import { Incident } from "../models/Incident.js";
import { IncidentStatus } from "shared-types";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { AuthenticatedRequest } from "../middlewares/types.js";
import { riskEngineClient } from "../services/riskEngineClient.js";
import mongoose from "mongoose";

export const getIncidents: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { status, severity, zone } = req.query;
  const query: any = { isArchived: false };

  if (status) query.status = status;
  if (severity) query.severity = severity;
  if (zone) query.zoneId = zone;

  const incidents = await Incident.find(query).populate("zoneId reportedBy assignedOfficer witnessWorkers");
  res.status(200).json({ success: true, data: incidents });
});

export const getIncidentById: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const incident = await Incident.findById(req.params.id).populate("zoneId reportedBy assignedOfficer witnessWorkers");
  if (!incident || incident.isArchived) {
    return next(new AppError("Incident not found", 404));
  }
  res.status(200).json({ success: true, data: incident });
});

export const createIncident: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { type, zoneId, severity, description, witnessWorkers, evidenceFiles } = req.body;

  const incident = await Incident.create({
    type,
    zoneId,
    severity,
    description,
    status: IncidentStatus.REPORTED,
    reportedBy: new mongoose.Types.ObjectId(req.user!.id),
    witnessWorkers,
    evidenceFiles,
    timeline: [
      {
        event: "Incident reported",
        actor: new mongoose.Types.ObjectId(req.user!.id),
        timestamp: new Date(),
        note: "Initial report logged by user."
      }
    ]
  });

  res.status(201).json({ success: true, data: incident });
});

export const updateIncident: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const incident = await Incident.findById(req.params.id);
  if (!incident || incident.isArchived) {
    return next(new AppError("Incident not found", 404));
  }

  const { description, severity, assignedOfficer, evidenceFiles } = req.body;
  if (description !== undefined) incident.description = description;
  if (severity !== undefined) incident.severity = severity;
  if (assignedOfficer !== undefined) incident.assignedOfficer = assignedOfficer;
  if (evidenceFiles !== undefined) incident.evidenceFiles = evidenceFiles;

  await incident.save();
  res.status(200).json({ success: true, data: incident });
});

export const updateIncidentStatus: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const incident = await Incident.findById(req.params.id);
  if (!incident || incident.isArchived) {
    return next(new AppError("Incident not found", 404));
  }

  const { status, note } = req.body;
  
  // Update status and append timeline entry server-side
  incident.status = status;
  incident.timeline.push({
    event: `Status updated to ${status}`,
    actor: new mongoose.Types.ObjectId(req.user!.id),
    timestamp: new Date(),
    note
  });

  await incident.save();
  res.status(200).json({ success: true, data: incident });
});

export const addComment: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const incident = await Incident.findById(req.params.id);
  if (!incident || incident.isArchived) {
    return next(new AppError("Incident not found", 404));
  }

  const { comment } = req.body;

  // Append comment timeline entry server-side
  incident.timeline.push({
    event: "Comment added",
    actor: new mongoose.Types.ObjectId(req.user!.id),
    timestamp: new Date(),
    note: comment
  });

  await incident.save();
  res.status(200).json({ success: true, data: incident });
});

export const rootCauseAnalysisProxy: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const incident = await Incident.findById(req.params.id);
  if (!incident || incident.isArchived) {
    return next(new AppError("Incident not found", 404));
  }

  try {
    // Proxy request to AI Engine
    const analysis = await riskEngineClient.proxyChat(
      req.user!.id,
      req.user!.role,
      `Analyze the root cause and safety regulations implications for the following incident: ${incident.description}`,
      []
    );

    incident.rootCauseAnalysis = analysis.reply;
    await incident.save();

    res.status(200).json({ success: true, data: { analysis: analysis.reply } });
  } catch (err: any) {
    return next(new AppError("Failed to fetch root cause analysis from AI Engine", 502));
  }
});

export const summarizeIncident: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const incident = await Incident.findById(req.params.id);
  if (!incident || incident.isArchived) {
    return next(new AppError("Incident not found", 404));
  }

  try {
    const summaryResult = await riskEngineClient.proxyChat(
      req.user!.id,
      req.user!.role,
      `Provide a brief, professional summary of this incident: ${incident.description}`,
      []
    );

    incident.aiSummary = summaryResult.reply;
    await incident.save();

    res.status(200).json({ success: true, data: { summary: summaryResult.reply } });
  } catch (err: any) {
    return next(new AppError("Failed to summarize incident from AI Engine", 502));
  }
});

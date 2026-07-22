import { Response, NextFunction, RequestHandler } from "express";
import { Alert, AlertStatus, AlertType } from "../models/Alert.js";
import { User } from "../models/User.js";
import { NotificationLog } from "../models/NotificationLog.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { AuthenticatedRequest } from "../middlewares/types.js";
import { getIO } from "../sockets/index.js";
import { notificationDispatch } from "../services/notificationDispatch.js";
import { logAudit } from "../utils/auditLogger.js";
import { AlertSeverity } from "shared-types";

export const getAlerts: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 15;
  const { severity, zone, status, type } = req.query;

  const query: any = { isArchived: false };
  if (severity) query.severity = severity;
  if (zone) query.zoneId = zone;
  if (status) query.status = status;
  if (type) query.type = type;

  const alerts = await Alert.find(query)
    .populate("zoneId")
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit);

  const total = await Alert.countDocuments(query);

  res.status(200).json({
    success: true,
    data: {
      alerts,
      total,
      page,
      pages: Math.ceil(total / limit)
    }
  });
});

export const getAlertById: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const alert = await Alert.findById(req.params.id).populate("zoneId");
  if (!alert || alert.isArchived) {
    return next(new AppError("Alert not found", 404));
  }
  res.status(200).json({ success: true, data: alert });
});

// Internal creation endpoint, called by AI/CV pipelines
export const createAlert: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { type, severity, zoneId, sourceRef, recommendedAction, isPredictive, projectedTimeToCritical } = req.body;

  const alert = await Alert.create({
    type,
    severity,
    zoneId,
    sourceRef,
    status: AlertStatus.NEW,
    recommendedAction,
    isPredictive: isPredictive || false,
    projectedTimeToCritical
  });

  // Emit socket event to alerts room
  try {
    const io = getIO();
    io.of("/alerts").emit("alert:new", alert);
  } catch (err) {
    // Ignore in tests if Socket.io is not running
  }

  // Retrieve active users and call notificationDispatch respecting preferences
  const activeUsers = await User.find({ isActive: true });
  const recipients = activeUsers.map((u) => ({
    id: u._id.toString(),
    email: u.email
  }));

  notificationDispatch(alert._id.toString(), recipients);

  res.status(201).json({ success: true, data: alert });
});

export const acknowledgeAlert: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const alert = await Alert.findById(req.params.id);
  if (!alert || alert.isArchived) {
    return next(new AppError("Alert not found", 404));
  }

  alert.status = AlertStatus.ACKNOWLEDGED;
  await alert.save();

  // Emit update socket event
  try {
    const io = getIO();
    io.of("/alerts").emit("alert:update", alert);
  } catch (err) {
    // Ignore socket error
  }

  res.status(200).json({ success: true, data: alert });
});

export const resolveAlert: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const alert = await Alert.findById(req.params.id);
  if (!alert || alert.isArchived) {
    return next(new AppError("Alert not found", 404));
  }

  alert.status = AlertStatus.RESOLVED;
  await alert.save();

  // Emit update socket event
  try {
    const io = getIO();
    io.of("/alerts").emit("alert:update", alert);
  } catch (err) {
    // Ignore socket error
  }

  res.status(200).json({ success: true, data: alert });
});

export const broadcastAlert: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { message, severity, zoneId } = req.body;
  if (!message) {
    return next(new AppError("Broadcast message is required", 400));
  }

  // Create Broadcast Alert
  const alert = await Alert.create({
    type: AlertType.SENSOR_THRESHOLD, // Default to general threshold trigger
    severity: severity || AlertSeverity.HIGH,
    zoneId: zoneId || new User()._id, // Dummy objectId if none provided
    sourceRef: "SYSTEM_BROADCAST",
    status: AlertStatus.NEW,
    recommendedAction: message
  });

  const before = alert.toObject();

  // Emit to all Socket.io namespaces
  try {
    const io = getIO();
    io.emit("alert:broadcast", { message, alertId: alert._id, severity });
  } catch (err) {
    // Ignore socket error
  }

  // Create Audit Log for broadcast
  await logAudit({
    actorId: req.user!.id,
    action: "ALERT_BROADCAST",
    entityType: "Alert",
    entityId: alert._id.toString(),
    before,
    after: alert.toObject(),
    ipAddress: req.ip
  });

  // Fan out NotificationLog entries for all active users across all channels (regardless of preferences)
  const activeUsers = await User.find({ isActive: true });
  const recipients = activeUsers.map((u) => ({
    id: u._id.toString(),
    email: u.email
  }));

  await notificationDispatch(alert._id.toString(), recipients, true);

  res.status(200).json({ success: true, data: { message: "Broadcast sent successfully" } });
});

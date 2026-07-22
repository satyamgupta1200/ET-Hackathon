import { Response, NextFunction, RequestHandler } from "express";
import { Sensor } from "../models/Sensor.js";
import { SensorReading } from "../models/SensorReading.js";
import { Alert, AlertStatus, AlertType } from "../models/Alert.js";
import { User } from "../models/User.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { AuthenticatedRequest } from "../middlewares/types.js";
import { getIO } from "../sockets/index.js";
import { riskEngineClient } from "../services/riskEngineClient.js";
import { notificationDispatch } from "../services/notificationDispatch.js";
import { AlertSeverity } from "shared-types";

export const getSensors: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const sensors = await Sensor.find({ isArchived: false }).populate("zoneId");
  res.status(200).json({ success: true, data: sensors });
});

export const getSensorById: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const sensor = await Sensor.findById(req.params.id).populate("zoneId");
  if (!sensor || sensor.isArchived) {
    return next(new AppError("Sensor not found", 404));
  }
  res.status(200).json({ success: true, data: sensor });
});

export const registerSensor: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { sensorId, type, zoneId, unit, thresholds } = req.body;

  const existing = await Sensor.findOne({ sensorId });
  if (existing) {
    return next(new AppError("Sensor with this sensorId already exists", 400));
  }

  const sensor = await Sensor.create({
    sensorId,
    type,
    zoneId,
    unit,
    thresholds
  });

  res.status(201).json({ success: true, data: sensor });
});

export const updateSensor: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const sensor = await Sensor.findById(req.params.id);
  if (!sensor || sensor.isArchived) {
    return next(new AppError("Sensor not found", 404));
  }

  const { zoneId, unit, thresholds } = req.body;
  if (zoneId !== undefined) sensor.zoneId = zoneId;
  if (unit !== undefined) sensor.unit = unit;
  if (thresholds !== undefined) sensor.thresholds = thresholds;

  await sensor.save();
  res.status(200).json({ success: true, data: sensor });
});

export const ingestReading: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const sensorId = req.params.id;
  const { value } = req.body;
  const timestamp = req.body.timestamp ? new Date(req.body.timestamp) : new Date();

  const sensor = await Sensor.findOne({ sensorId });
  if (!sensor || sensor.isArchived) {
    return next(new AppError("Sensor not found", 404));
  }

  // Reject if older than lastReading timestamp
  if (sensor.lastReading?.timestamp && timestamp < sensor.lastReading.timestamp) {
    return next(new AppError("Ingestion rejected: reading is older than latest record", 400));
  }

  // Update lastReading
  sensor.lastReading = { value, timestamp };
  await sensor.save();

  // Persist reading
  const reading = await SensorReading.create({ sensorId, value, timestamp });

  // Emit Socket.io event to zone room
  try {
    const io = getIO();
    io.of("/sensors").to(`zone:${sensor.zoneId.toString()}`).emit("sensor:update", {
      sensorId,
      type: sensor.type,
      zoneId: sensor.zoneId,
      value,
      timestamp
    });
  } catch (err) {
    // Suppress socket error in test context
  }

  // Asynchronously trigger AI engine risk recompute (fire-and-forget)
  try {
    riskEngineClient.recomputeRisk(sensor.zoneId.toString());
  } catch (err) {
    console.error(`AI risk engine call failed for zone ${sensor.zoneId}:`, err);
  }

  // Threshold alert evaluation: critical and warning handling
  if (value >= sensor.thresholds.critical) {
    const alert = await Alert.create({
      type: AlertType.SENSOR_THRESHOLD,
      severity: AlertSeverity.CRITICAL,
      zoneId: sensor.zoneId,
      sourceRef: sensorId,
      status: AlertStatus.NEW,
      recommendedAction: `Ventilate area immediately. Gas/telemetry value of ${value} exceeded critical threshold of ${sensor.thresholds.critical}.`,
      isPredictive: false
    });
    try {
      const io = getIO();
      io.of("/alerts").emit("alert:new", alert);

      const officers = await User.find({ role: { $in: ["SAFETY_OFFICER", "ADMIN"] }, isActive: true });
      const recipients = officers.map((o) => ({ id: o._id.toString(), email: o.email }));
      notificationDispatch(alert._id.toString(), recipients);
    } catch (err) {
      // Suppress socket error in test context
    }
  } else if (value >= sensor.thresholds.warning) {
    const alert = await Alert.create({
      type: AlertType.SENSOR_THRESHOLD,
      severity: AlertSeverity.HIGH,
      zoneId: sensor.zoneId,
      sourceRef: sensorId,
      status: AlertStatus.NEW,
      recommendedAction: `Sensor reading ${value} exceeded warning threshold of ${sensor.thresholds.warning}. Consider inspection.`,
      isPredictive: false
    });
    try {
      const io = getIO();
      io.of("/alerts").emit("alert:new", alert);

      const officers = await User.find({ role: { $in: ["SAFETY_OFFICER", "ADMIN"] }, isActive: true });
      const recipients = officers.map((o) => ({ id: o._id.toString(), email: o.email }));
      notificationDispatch(alert._id.toString(), recipients);
    } catch (err) {
      // Suppress socket error in test context
    }
  }

  res.status(200).json({ success: true, data: reading });
});

export const replayHistory: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { from, to } = req.query;
  const speed = parseInt(req.query.speed as string) || 1;

  if (!from || !to) {
    return next(new AppError("from and to query parameters are required", 400));
  }

  const readings = await SensorReading.find({
    timestamp: { $gte: new Date(from as string), $lte: new Date(to as string) }
  }).sort({ timestamp: 1 });

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  let index = 0;
  const sendChunk = () => {
    if (index >= readings.length) {
      res.write("event: end\ndata: Replay completed\n\n");
      res.end();
      return;
    }

    const item = readings[index];
    res.write(`data: ${JSON.stringify(item)}\n\n`);
    index++;

    // Adjust playback interval speed
    setTimeout(sendChunk, Math.max(100, 1000 / speed));
  };

  sendChunk();
});

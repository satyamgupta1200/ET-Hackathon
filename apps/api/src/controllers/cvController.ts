import { Response, NextFunction, RequestHandler } from "express";
import { Violation } from "../models/Violation.js";
import { Alert, AlertStatus, AlertType } from "../models/Alert.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { AuthenticatedRequest } from "../middlewares/types.js";
import { getIO } from "../sockets/index.js";
import { AlertSeverity } from "shared-types";

export const createViolationEvent: RequestHandler = asyncHandler(async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const { zoneId, cameraId, violationType, workerId, evidenceImageUrl } = req.body;
  const timestamp = new Date();

  // Debounce logic: same worker/zone/type within 60 seconds
  const debounceWindow = new Date(timestamp.getTime() - 60000);

  const query: any = {
    zoneId,
    violationType,
    isArchived: false,
    timestamp: { $gte: debounceWindow }
  };

  if (workerId) {
    query.workerId = workerId;
  } else {
    query.cameraId = cameraId;
  }

  const existingViolation = await Violation.findOne(query);
  if (existingViolation) {
    // Return existing violation without creating duplicate events
    return res.status(200).json({
      success: true,
      message: "Violation event debounced. Existing ongoing event found.",
      data: existingViolation
    });
  }

  // Create Violation
  const violation = await Violation.create({
    zoneId,
    cameraId,
    violationType,
    workerId,
    evidenceImageUrl,
    timestamp
  });

  // Create corresponding Alert
  const alert = await Alert.create({
    type: AlertType.PPE_VIOLATION,
    severity: AlertSeverity.HIGH,
    zoneId,
    sourceRef: cameraId,
    status: AlertStatus.NEW,
    recommendedAction: `PPE Violation detected: [${violationType}]. Verify worker identity immediately.`
  });

  // Emit alert event
  try {
    const io = getIO();
    io.of("/alerts").emit("alert:new", alert);
  } catch (err) {
    // Ignore socket error
  }

  res.status(201).json({
    success: true,
    data: {
      violation,
      alert
    }
  });
});

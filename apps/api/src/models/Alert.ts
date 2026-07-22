import mongoose, { Schema, Document } from "mongoose";
import { AlertSeverity } from "shared-types";

export enum AlertType {
  SENSOR_THRESHOLD = "SENSOR_THRESHOLD",
  PPE_VIOLATION = "PPE_VIOLATION",
  RESTRICTED_AREA = "RESTRICTED_AREA",
  FIRE_SMOKE = "FIRE_SMOKE",
  PREDICTIVE = "PREDICTIVE"
}

export enum AlertStatus {
  NEW = "NEW",
  ACKNOWLEDGED = "ACKNOWLEDGED",
  RESOLVED = "RESOLVED"
}

export interface IAlert extends Document {
  type: AlertType;
  severity: AlertSeverity;
  zoneId: mongoose.Types.ObjectId;
  sourceRef: string; // e.g. SensorId or CameraId
  status: AlertStatus;
  recommendedAction?: string;
  isPredictive: boolean;
  projectedTimeToCritical?: number; // minutes
  isArchived: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const AlertSchema = new Schema(
  {
    type: { type: String, enum: Object.values(AlertType), required: true },
    severity: { type: String, enum: Object.values(AlertSeverity), required: true },
    zoneId: { type: Schema.Types.ObjectId, ref: "Zone", required: true },
    sourceRef: { type: String, required: true },
    status: {
      type: String,
      enum: Object.values(AlertStatus),
      default: AlertStatus.NEW
    },
    recommendedAction: { type: String },
    isPredictive: { type: Boolean, default: false },
    projectedTimeToCritical: { type: Number },
    isArchived: { type: Boolean, default: false }
  },
  { timestamps: true }
);

// High-performance operational indexing
AlertSchema.index({ status: 1, severity: 1, createdAt: -1 });

export const Alert = mongoose.model<IAlert>("Alert", AlertSchema);

import mongoose, { Schema, Document } from "mongoose";
import { SensorType } from "shared-types";

export interface ISensor extends Document {
  sensorId: string;
  type: SensorType;
  zoneId: mongoose.Types.ObjectId;
  unit: string;
  thresholds: {
    warning: number;
    critical: number;
  };
  lastReading?: {
    value: number;
    timestamp: Date;
  };
  isArchived: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const SensorSchema = new Schema(
  {
    sensorId: { type: String, required: true, unique: true },
    type: { type: String, enum: Object.values(SensorType), required: true },
    zoneId: { type: Schema.Types.ObjectId, ref: "Zone", required: true },
    unit: { type: String, required: true },
    thresholds: {
      warning: { type: Number, required: true },
      critical: { type: Number, required: true }
    },
    lastReading: {
      value: { type: Number },
      timestamp: { type: Date }
    },
    isArchived: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export const Sensor = mongoose.model<ISensor>("Sensor", SensorSchema);

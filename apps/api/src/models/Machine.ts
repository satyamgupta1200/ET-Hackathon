import mongoose, { Schema, Document } from "mongoose";

export enum MachineStatus {
  OPERATIONAL = "OPERATIONAL",
  DEGRADED = "DEGRADED",
  DOWN = "DOWN"
}

export interface IMachine extends Document {
  name: string;
  zoneId: mongoose.Types.ObjectId;
  type: string;
  lastMaintenanceDate: Date;
  maintenanceIntervalDays: number;
  status: MachineStatus;
  linkedSensors: string[]; // references sensorId
  isArchived: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const MachineSchema = new Schema(
  {
    name: { type: String, required: true },
    zoneId: { type: Schema.Types.ObjectId, ref: "Zone", required: true },
    type: { type: String, required: true },
    lastMaintenanceDate: { type: Date, required: true },
    maintenanceIntervalDays: { type: Number, required: true },
    status: {
      type: String,
      enum: Object.values(MachineStatus),
      default: MachineStatus.OPERATIONAL
    },
    linkedSensors: { type: [String], default: [] },
    isArchived: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export const Machine = mongoose.model<IMachine>("Machine", MachineSchema);

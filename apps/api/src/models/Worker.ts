import mongoose, { Schema, Document } from "mongoose";

export enum PPEComplianceStatus {
  COMPLIANT = "COMPLIANT",
  NON_COMPLIANT = "NON_COMPLIANT",
  UNKNOWN = "UNKNOWN"
}

export interface IWorker extends Document {
  name: string;
  employeeId: string;
  trade: string;
  zoneId?: mongoose.Types.ObjectId;
  certifications: string[];
  ppeComplianceStatus: PPEComplianceStatus;
  currentLocation?: {
    zoneId?: mongoose.Types.ObjectId;
    updatedAt: Date;
  };
  photoUrl?: string;
  isActive: boolean;
  isArchived: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const WorkerSchema = new Schema(
  {
    name: { type: String, required: true },
    employeeId: { type: String, required: true, unique: true },
    trade: { type: String, required: true },
    zoneId: { type: Schema.Types.ObjectId, ref: "Zone" },
    certifications: { type: [String], default: [] },
    ppeComplianceStatus: {
      type: String,
      enum: Object.values(PPEComplianceStatus),
      default: PPEComplianceStatus.UNKNOWN
    },
    currentLocation: {
      zoneId: { type: Schema.Types.ObjectId, ref: "Zone" },
      updatedAt: { type: Date, default: Date.now }
    },
    photoUrl: { type: String },
    isActive: { type: Boolean, default: true },
    isArchived: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export const Worker = mongoose.model<IWorker>("Worker", WorkerSchema);

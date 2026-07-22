import mongoose, { Schema, Document } from "mongoose";

export interface IViolation extends Document {
  zoneId: mongoose.Types.ObjectId;
  cameraId: string;
  violationType: string; // e.g. "NO_HELMET", "NO_VEST"
  workerId?: mongoose.Types.ObjectId;
  evidenceImageUrl?: string;
  timestamp: Date;
  isArchived: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ViolationSchema = new Schema(
  {
    zoneId: { type: Schema.Types.ObjectId, ref: "Zone", required: true },
    cameraId: { type: String, required: true },
    violationType: { type: String, required: true },
    workerId: { type: Schema.Types.ObjectId, ref: "Worker" },
    evidenceImageUrl: { type: String },
    timestamp: { type: Date, required: true, default: Date.now },
    isArchived: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export const Violation = mongoose.model<IViolation>("Violation", ViolationSchema);

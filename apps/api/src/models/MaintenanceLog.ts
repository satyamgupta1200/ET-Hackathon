import mongoose, { Schema, Document } from "mongoose";

export interface IMaintenanceLog extends Document {
  machineId: mongoose.Types.ObjectId;
  performedBy: mongoose.Types.ObjectId; // User reference
  date: Date;
  notes: string;
  nextDueDate: Date;
  isArchived: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const MaintenanceLogSchema = new Schema(
  {
    machineId: { type: Schema.Types.ObjectId, ref: "Machine", required: true },
    performedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    date: { type: Date, required: true },
    notes: { type: String, required: true },
    nextDueDate: { type: Date, required: true },
    isArchived: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export const MaintenanceLog = mongoose.model<IMaintenanceLog>("MaintenanceLog", MaintenanceLogSchema);

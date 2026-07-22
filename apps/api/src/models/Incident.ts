import mongoose, { Schema, Document } from "mongoose";
import { IncidentStatus, AlertSeverity } from "shared-types";

export interface IIncidentTimelineEvent {
  event: string;
  actor: mongoose.Types.ObjectId; // User reference
  timestamp: Date;
  note?: string;
}

export interface IIncident extends Document {
  type: string;
  zoneId: mongoose.Types.ObjectId;
  severity: AlertSeverity;
  description: string;
  status: IncidentStatus;
  reportedBy: mongoose.Types.ObjectId;
  assignedOfficer?: mongoose.Types.ObjectId;
  linkedAlerts: mongoose.Types.ObjectId[];
  evidenceFiles: string[];
  witnessWorkers: mongoose.Types.ObjectId[]; // Worker references
  timeline: IIncidentTimelineEvent[];
  aiSummary?: string;
  rootCauseAnalysis?: string;
  isArchived: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const TimelineEventSchema = new Schema({
  event: { type: String, required: true },
  actor: { type: Schema.Types.ObjectId, ref: "User", required: true },
  timestamp: { type: Date, default: Date.now },
  note: { type: String }
}, { _id: false });

const IncidentSchema = new Schema(
  {
    type: { type: String, required: true },
    zoneId: { type: Schema.Types.ObjectId, ref: "Zone", required: true },
    severity: { type: String, enum: Object.values(AlertSeverity), required: true },
    description: { type: String, required: true },
    status: {
      type: String,
      enum: Object.values(IncidentStatus),
      default: IncidentStatus.REPORTED
    },
    reportedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    assignedOfficer: { type: Schema.Types.ObjectId, ref: "User" },
    linkedAlerts: { type: [{ type: Schema.Types.ObjectId, ref: "Alert" }], default: [] },
    evidenceFiles: { type: [String], default: [] },
    witnessWorkers: { type: [{ type: Schema.Types.ObjectId, ref: "Worker" }], default: [] },
    timeline: { type: [TimelineEventSchema], default: [] },
    aiSummary: { type: String },
    rootCauseAnalysis: { type: String },
    isArchived: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export const Incident = mongoose.model<IIncident>("Incident", IncidentSchema);

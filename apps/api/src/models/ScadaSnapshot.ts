import mongoose, { Schema, Document } from "mongoose";

export interface IScadaZoneAggregatedReading {
  zoneId: mongoose.Types.ObjectId;
  aggregatedReadings: Record<string, any>; // Keyed by sensor type, value is mean/max metrics
}

export interface IScadaSnapshot extends Document {
  timestamp: Date;
  zones: IScadaZoneAggregatedReading[];
  isArchived: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ScadaZoneSchema = new Schema({
  zoneId: { type: Schema.Types.ObjectId, ref: "Zone", required: true },
  aggregatedReadings: { type: Schema.Types.Mixed, required: false }
}, { _id: false });

const ScadaSnapshotSchema = new Schema(
  {
    timestamp: { type: Date, required: true, default: Date.now },
    zones: { type: [ScadaZoneSchema], default: [] },
    isArchived: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export const ScadaSnapshot = mongoose.model<IScadaSnapshot>("ScadaSnapshot", ScadaSnapshotSchema);

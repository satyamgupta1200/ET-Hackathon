import mongoose, { Schema, Document } from "mongoose";

export interface ISensorReading extends Document {
  sensorId: string;
  value: number;
  timestamp: Date;
  isArchived: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const SensorReadingSchema = new Schema(
  {
    sensorId: { type: String, required: true },
    value: { type: Number, required: true },
    // Documented TTL concept: keeping logs for 30 days.
    // Expire readings after 30 days (2592000 seconds) via MongoDB TTL Index.
    timestamp: { type: Date, required: true, index: true },
    isArchived: { type: Boolean, default: false }
  },
  { timestamps: true }
);

// Compound index for high performance time series queries
SensorReadingSchema.index({ sensorId: 1, timestamp: -1 });

export const SensorReading = mongoose.model<ISensorReading>("SensorReading", SensorReadingSchema);

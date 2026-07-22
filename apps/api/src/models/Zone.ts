import mongoose, { Schema, Document } from "mongoose";

export interface IZone extends Document {
  name: string;
  coordinates: number[][]; // Polygon coords
  riskWeight: number;
  requiresMask: boolean;
  isRestricted: boolean;
  isArchived: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const ZoneSchema = new Schema(
  {
    name: { type: String, required: true },
    coordinates: { type: [[Number]], default: [] },
    riskWeight: { type: Number, default: 1.0 },
    requiresMask: { type: Boolean, default: false },
    isRestricted: { type: Boolean, default: false },
    isArchived: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export const Zone = mongoose.model<IZone>("Zone", ZoneSchema);

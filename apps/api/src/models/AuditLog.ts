import mongoose, { Schema, Document } from "mongoose";

export interface IAuditLog extends Document {
  actorId: string;
  action: string;
  entityType: string;
  entityId: string;
  before?: Record<string, any>;
  after?: Record<string, any>;
  timestamp: Date;
  ipAddress?: string;
  isArchived: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const AuditLogSchema: Schema = new Schema(
  {
    actorId: { type: String, required: true },
    action: { type: String, required: true },
    entityType: { type: String, required: true },
    entityId: { type: String, required: true },
    before: { type: Schema.Types.Mixed },
    after: { type: Schema.Types.Mixed },
    timestamp: { type: Date, default: Date.now },
    ipAddress: { type: String },
    isArchived: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Immutable constraint logic is enforced at route/middleware level
export const AuditLog = mongoose.model<IAuditLog>("AuditLog", AuditLogSchema);

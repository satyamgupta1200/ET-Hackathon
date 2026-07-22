import { AuditLog } from "../models/AuditLog.js";

interface AuditLogPayload {
  actorId: string;
  action: string;
  entityType: string;
  entityId: string;
  before?: Record<string, any>;
  after?: Record<string, any>;
  ipAddress?: string;
}

export async function logAudit(payload: AuditLogPayload) {
  try {
    await AuditLog.create({
      actorId: payload.actorId,
      action: payload.action,
      entityType: payload.entityType,
      entityId: payload.entityId,
      before: payload.before,
      after: payload.after,
      ipAddress: payload.ipAddress,
      timestamp: new Date(),
    });
  } catch (err) {
    console.error("❌ Failed to save AuditLog:", err);
  }
}

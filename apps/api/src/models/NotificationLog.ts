import mongoose, { Schema, Document } from "mongoose";

export enum NotificationChannel {
  EMAIL = "EMAIL",
  SMS = "SMS",
  DASHBOARD = "DASHBOARD"
}

export enum NotificationStatus {
  SENT = "SENT",
  FAILED = "FAILED",
  PENDING = "PENDING"
}

export interface INotificationLog extends Document {
  recipientId: mongoose.Types.ObjectId; // User reference
  channel: NotificationChannel;
  relatedAlertId?: mongoose.Types.ObjectId;
  status: NotificationStatus;
  sentAt: Date;
  isArchived: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const NotificationLogSchema = new Schema(
  {
    recipientId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    channel: {
      type: String,
      enum: Object.values(NotificationChannel),
      required: true
    },
    relatedAlertId: { type: Schema.Types.ObjectId, ref: "Alert" },
    status: {
      type: String,
      enum: Object.values(NotificationStatus),
      default: NotificationStatus.PENDING
    },
    sentAt: { type: Date, default: Date.now },
    isArchived: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export const NotificationLog = mongoose.model<INotificationLog>("NotificationLog", NotificationLogSchema);

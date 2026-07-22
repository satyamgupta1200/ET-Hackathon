import mongoose, { Schema, Document } from "mongoose";
import { UserRole } from "shared-types";

export interface IUserNotificationPref {
  email: boolean;
  sms: boolean;
  dashboard: boolean;
}

export interface IUserNotificationPreferences {
  low: IUserNotificationPref;
  medium: IUserNotificationPref;
  high: IUserNotificationPref;
  critical: IUserNotificationPref;
}

export interface IUser extends Document {
  email: string;
  passwordHash: string;
  name: string;
  role: UserRole;
  isActive: boolean;
  notificationPreferences: IUserNotificationPreferences;
  refreshTokenHash?: string;
  isArchived: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const NotificationPrefSchema = new Schema({
  email: { type: Boolean, default: true },
  sms: { type: Boolean, default: false },
  dashboard: { type: Boolean, default: true }
}, { _id: false });

const UserSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, "Please use a valid email address"]
    },
    passwordHash: { type: String, required: true },
    name: { type: String, required: true },
    role: {
      type: String,
      enum: Object.values(UserRole),
      default: UserRole.WORKER
    },
    isActive: { type: Boolean, default: true },
    notificationPreferences: {
      low: { type: NotificationPrefSchema, default: () => ({}) },
      medium: { type: NotificationPrefSchema, default: () => ({}) },
      high: { type: NotificationPrefSchema, default: () => ({}) },
      critical: { type: NotificationPrefSchema, default: () => ({}) }
    },
    refreshTokenHash: { type: String },
    isArchived: { type: Boolean, default: false }
  },
  { timestamps: true }
);

UserSchema.set("toJSON", {
  transform: (doc, ret) => {
    const userRet = ret as any;
    delete userRet.passwordHash;
    delete userRet.refreshTokenHash;
    return userRet;
  }
});

export const User = mongoose.model<IUser>("User", UserSchema);

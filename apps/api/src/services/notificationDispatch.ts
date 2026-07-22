import mongoose from "mongoose";
import { User, NotificationLog, Alert } from "../models/index.js";
import { NotificationChannel, NotificationStatus } from "../models/NotificationLog.js";
import { emailService } from "./notifications/emailService.js";
import { smsService } from "./notifications/smsService.js";
import { dashboardChannel } from "./notifications/dashboardChannel.js";
import { AlertSeverity } from "shared-types";

interface Recipient {
  id: string;
  email: string;
  phone?: string;
}

export async function notificationDispatch(
  alertId: string,
  recipients: Recipient[],
  isBroadcast = false
): Promise<void> {
  const alert = await Alert.findById(alertId);
  if (!alert) return;

  const severityKey = alert.severity.toLowerCase() as "low" | "medium" | "high" | "critical";
  const alertMessage = `⚠️ [${alert.severity} Alert] ${alert.type} in Zone ${alert.zoneId}. Recommended Action: ${alert.recommendedAction || "None"}`;

  for (const rec of recipients) {
    const user = await User.findById(rec.id);
    if (!user) continue;

    const prefs = user.notificationPreferences?.[severityKey] || { email: true, sms: false, dashboard: true };

    const emailEnabled = isBroadcast || prefs.email;
    const smsEnabled = isBroadcast || prefs.sms;
    const dashboardEnabled = isBroadcast || prefs.dashboard;

    // 1. Email Dispatch
    if (emailEnabled) {
      const emailLog = await NotificationLog.create({
        recipientId: user._id,
        channel: NotificationChannel.EMAIL,
        relatedAlertId: alert._id,
        status: NotificationStatus.PENDING,
        sentAt: new Date()
      });

      emailService.sendEmail(rec.email, `SafeVision Alert: ${alert.type}`, alertMessage)
        .then(async (success) => {
          try {
            await NotificationLog.findByIdAndUpdate(emailLog._id, {
              status: success ? NotificationStatus.SENT : NotificationStatus.FAILED
            });
          } catch (e) {}
        })
        .catch(async (err) => {
          console.error("❌ Email notification failed:", err.message);
          try {
            await NotificationLog.findByIdAndUpdate(emailLog._id, { status: NotificationStatus.FAILED });
          } catch (e) {}
        });
    }

    // 2. SMS Dispatch
    if (smsEnabled && rec.phone) {
      const smsLog = await NotificationLog.create({
        recipientId: user._id,
        channel: NotificationChannel.SMS,
        relatedAlertId: alert._id,
        status: NotificationStatus.PENDING,
        sentAt: new Date()
      });

      smsService.sendSMS(rec.phone, alertMessage)
        .then(async (success) => {
          try {
            await NotificationLog.findByIdAndUpdate(smsLog._id, {
              status: success ? NotificationStatus.SENT : NotificationStatus.FAILED
            });
          } catch (e) {}
        })
        .catch(async (err) => {
          console.error("❌ SMS notification failed:", err.message);
          try {
            await NotificationLog.findByIdAndUpdate(smsLog._id, { status: NotificationStatus.FAILED });
          } catch (e) {}
        });
    }

    // 3. Dashboard Socket Dispatch
    if (dashboardEnabled) {
      const dbLog = await NotificationLog.create({
        recipientId: user._id,
        channel: NotificationChannel.DASHBOARD,
        relatedAlertId: alert._id,
        status: NotificationStatus.PENDING,
        sentAt: new Date()
      });

      dashboardChannel.notifyUser(user._id.toString(), {
        alertId: alert._id,
        type: alert.type,
        severity: alert.severity,
        message: alertMessage,
        createdAt: alert.createdAt
      })
        .then(async (success) => {
          try {
            await NotificationLog.findByIdAndUpdate(dbLog._id, {
              status: success ? NotificationStatus.SENT : NotificationStatus.FAILED
            });
          } catch (e) {}
        })
        .catch(async (err) => {
          console.error("❌ Dashboard notification failed:", err.message);
          try {
            await NotificationLog.findByIdAndUpdate(dbLog._id, { status: NotificationStatus.FAILED });
          } catch (e) {}
        });
    }
  }
}

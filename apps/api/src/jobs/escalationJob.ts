import cron from "node-cron";
import { Alert, User } from "../models/index.js";
import { AlertStatus, AlertType } from "../models/Alert.js";
import { AlertSeverity } from "shared-types";
import { notificationDispatch } from "../services/notificationDispatch.js";

// Configurable timeout read from environment or default (5 minutes in ms)
const ESCALATION_TIMEOUT_MS = 5 * 60 * 1000;

export function startEscalationJob() {
  // Run every minute
  cron.schedule("* * * * *", async () => {
    try {
      console.log("⏱️ Running CRITICAL Alert Escalation Check...");

      const now = new Date();
      const cutoffTime = new Date(now.getTime() - ESCALATION_TIMEOUT_MS);

      // Find critical unacknowledged alerts
      const unacknowledgedCriticalAlerts = await Alert.find({
        severity: AlertSeverity.CRITICAL,
        status: AlertStatus.NEW
      });

      for (const alert of unacknowledgedCriticalAlerts) {
        const isFireSmoke = alert.type === AlertType.FIRE_SMOKE;
        const isPredictive = alert.type === AlertType.PREDICTIVE;
        const isOverdue = alert.createdAt < cutoffTime;

        // Fire/smoke + CRITICAL predictive alerts bypass timeout and escalate immediately
        if (isFireSmoke || isPredictive || isOverdue) {
          console.log(`🚨 Escalating Alert: [${alert.type}] ID: ${alert._id}`);

          // Fetch all safety officers and admins to notify
          const officers = await User.find({
            role: { $in: ["SAFETY_OFFICER", "ADMIN"] },
            isActive: true
          });

          const recipients = officers.map((o) => ({
            id: o._id.toString(),
            email: o.email
          }));

          // Dispatch notification
          await notificationDispatch(alert._id.toString(), recipients, true);

          // Update sourceRef or logs to record escalation event
          console.log(`🚨 Notification dispatched to safety officers for Alert ${alert._id}`);
        }
      }
    } catch (err: any) {
      console.error("❌ Escalation Job failed:", err.message);
    }
  });

  console.log("⏰ CRITICAL Alert Escalation Job scheduled successfully.");
}

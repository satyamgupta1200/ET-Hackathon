import { Router } from "express";
import { authenticate } from "../middlewares/authenticate.js";
import { authorize } from "../middlewares/authorize.js";
import { UserRole } from "shared-types";
import {
  getAlerts,
  getAlertById,
  createAlert,
  acknowledgeAlert,
  resolveAlert,
  broadcastAlert
} from "../controllers/alertController.js";

const router: Router = Router();

// Read
router.get("/", authenticate as any, getAlerts);
router.get("/:id", authenticate as any, getAlertById);

// Update/Acknowledge
router.patch("/:id/acknowledge", authenticate as any, acknowledgeAlert);
router.patch("/:id/resolve", authenticate as any, resolveAlert);

// Broadcast: Admin/SafetyOfficer only
router.post("/broadcast", (authenticate as any), authorize(UserRole.ADMIN, UserRole.SAFETY_OFFICER) as any, broadcastAlert);

// Internal creation route
router.post("/", createAlert);

export default router;

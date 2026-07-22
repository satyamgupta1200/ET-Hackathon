import { Router } from "express";
import { authenticate } from "../middlewares/authenticate.js";
import { authorize } from "../middlewares/authorize.js";
import { UserRole } from "shared-types";
import { validate } from "../middlewares/validate.js";
import { updateThresholdsSchema } from "../validators/adminValidators.js";
import {
  getThresholds,
  updateThresholds,
  getAuditLogs,
  getSystemHealth,
  startSimulator,
  stopSimulator,
  triggerScenario
} from "../controllers/adminController.js";

const router: Router = Router();

// Protect all admin routes
const authAdmin = [authenticate, authorize(UserRole.ADMIN)];

router.get("/thresholds", ...authAdmin as any, getThresholds);
router.patch("/thresholds", ...authAdmin as any, validate(updateThresholdsSchema), updateThresholds);

router.get("/audit-logs", ...authAdmin as any, getAuditLogs);
router.get("/system-health", ...authAdmin as any, getSystemHealth);

// Simulator management
router.post("/simulator/start", ...authAdmin as any, startSimulator);
router.post("/simulator/stop", ...authAdmin as any, stopSimulator);
router.post("/simulator/trigger-scenario", ...authAdmin as any, triggerScenario);

export default router;

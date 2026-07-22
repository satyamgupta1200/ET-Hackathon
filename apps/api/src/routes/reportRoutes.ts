import { Router } from "express";
import { authenticate } from "../middlewares/authenticate.js";
import { authorize } from "../middlewares/authorize.js";
import { UserRole } from "shared-types";
import {
  exportIncident,
  exportSafety,
  exportMonthly,
  exportAudit
} from "../controllers/reportController.js";

const router: Router = Router();

// General safety & incident exports
router.get("/incident/:id/export", authenticate as any, exportIncident);
router.get("/safety/export", authenticate as any, exportSafety);
router.get("/monthly/export", authenticate as any, exportMonthly);

// Audit export: Admin and Auditor only
router.get("/audit/export", (authenticate as any), authorize(UserRole.ADMIN, UserRole.AUDITOR) as any, exportAudit);

export default router;

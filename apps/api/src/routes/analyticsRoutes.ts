import { Router } from "express";
import { authenticate } from "../middlewares/authenticate.js";
import {
  getDashboardSummary,
  getRiskTrend,
  getViolationBreakdown,
  getIncidentFrequency,
  getSensorAnomalies
} from "../controllers/analyticsController.js";

const router: Router = Router();

router.get("/dashboard-summary", authenticate as any, getDashboardSummary);
router.get("/risk-trend", authenticate as any, getRiskTrend);
router.get("/violation-breakdown", authenticate as any, getViolationBreakdown);
router.get("/incident-frequency", authenticate as any, getIncidentFrequency);
router.get("/sensor-anomalies", authenticate as any, getSensorAnomalies);

export default router;

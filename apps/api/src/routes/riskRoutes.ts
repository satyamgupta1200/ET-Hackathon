import { Router } from "express";
import { authenticate } from "../middlewares/authenticate.js";
import { getCurrentRisk, getZoneRisk, getZoneTrend } from "../controllers/riskController.js";

const router: Router = Router();

router.get("/current", authenticate as any, getCurrentRisk);
router.get("/zones/:zoneId", authenticate as any, getZoneRisk);
router.get("/zones/:zoneId/trend", authenticate as any, getZoneTrend);

export default router;

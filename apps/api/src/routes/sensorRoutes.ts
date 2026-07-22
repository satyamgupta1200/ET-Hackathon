import { Router } from "express";
import { authenticate } from "../middlewares/authenticate.js";
import { authorize } from "../middlewares/authorize.js";
import { UserRole } from "shared-types";
import { validate } from "../middlewares/validate.js";
import {
  registerSensorSchema,
  updateSensorSchema,
  ingestReadingSchema
} from "../validators/sensorValidators.js";
import {
  getSensors,
  getSensorById,
  registerSensor,
  updateSensor,
  ingestReading,
  replayHistory
} from "../controllers/sensorController.js";

const router: Router = Router();

// Replay history
router.get("/history/replay", authenticate as any, replayHistory);

// Read: all roles
router.get("/", authenticate as any, getSensors);
router.get("/:id", authenticate as any, getSensorById);

// Admin only mutations
const authAdmin = [authenticate, authorize(UserRole.ADMIN)];

router.post("/", ...authAdmin as any, validate(registerSensorSchema), registerSensor);
router.patch("/:id", ...authAdmin as any, validate(updateSensorSchema), updateSensor);

// Telemetry Ingest
router.post("/:id/ingest", validate(ingestReadingSchema), ingestReading);

export default router;

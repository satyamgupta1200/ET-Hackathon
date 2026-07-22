import { Router } from "express";
import { authenticate } from "../middlewares/authenticate.js";
import { authorize } from "../middlewares/authorize.js";
import { UserRole } from "shared-types";
import { validate } from "../middlewares/validate.js";
import { createZoneSchema, updateZoneSchema } from "../validators/zoneValidators.js";
import {
  getZones,
  getZoneById,
  createZone,
  updateZone,
  deleteZone
} from "../controllers/zoneController.js";

const router: Router = Router();

// Read: all roles
router.get("/", authenticate as any, getZones);
router.get("/:id", authenticate as any, getZoneById);

// Admin only mutations
const authAdmin = [authenticate, authorize(UserRole.ADMIN)];

router.post("/", ...authAdmin as any, validate(createZoneSchema), createZone);
router.patch("/:id", ...authAdmin as any, validate(updateZoneSchema), updateZone);
router.delete("/:id", ...authAdmin as any, deleteZone);

export default router;

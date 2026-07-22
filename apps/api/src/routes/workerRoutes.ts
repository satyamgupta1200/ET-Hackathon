import { Router } from "express";
import { authenticate } from "../middlewares/authenticate.js";
import { authorize } from "../middlewares/authorize.js";
import { UserRole } from "shared-types";
import { validate } from "../middlewares/validate.js";
import {
  createWorkerSchema,
  updateWorkerSchema,
  updateLocationSchema
} from "../validators/workerValidators.js";
import {
  getWorkers,
  getWorkerById,
  createWorker,
  updateWorker,
  updateWorkerLocation,
  deleteWorker
} from "../controllers/workerController.js";

const router: Router = Router();

// Read: all roles
router.get("/", authenticate as any, getWorkers);
router.get("/:id", authenticate as any, getWorkerById);

// Create/edit/delete: Admin + SafetyOfficer only
const authMutations = [authenticate, authorize(UserRole.ADMIN, UserRole.SAFETY_OFFICER)];

router.post("/", ...authMutations as any, validate(createWorkerSchema), createWorker);
router.patch("/:id", ...authMutations as any, validate(updateWorkerSchema), updateWorker);
router.patch("/:id/location", ...authMutations as any, validate(updateLocationSchema), updateWorkerLocation);
router.delete("/:id", ...authMutations as any, deleteWorker);

export default router;

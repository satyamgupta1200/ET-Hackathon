import { Router } from "express";
import { authenticate } from "../middlewares/authenticate.js";
import { authorize } from "../middlewares/authorize.js";
import { UserRole } from "shared-types";
import { validate } from "../middlewares/validate.js";
import {
  createPermitSchema,
  updatePermitSchema,
  approvePermitSchema
} from "../validators/permitValidators.js";
import {
  getPermits,
  getPermitById,
  createPermit,
  updatePermit,
  submitPermit,
  approvePermit,
  rejectPermit,
  closePermit
} from "../controllers/permitController.js";

const router: Router = Router();

// Read
router.get("/", authenticate as any, getPermits);
router.get("/:id", authenticate as any, getPermitById);

// Create/Edit
router.post("/", authenticate as any, validate(createPermitSchema), createPermit);
router.patch("/:id", authenticate as any, validate(updatePermitSchema), updatePermit);

// State transitions
router.post("/:id/submit", authenticate as any, submitPermit);

// Approvals: SafetyOfficer/Admin only
const authApprovers = [authenticate, authorize(UserRole.ADMIN, UserRole.SAFETY_OFFICER)];
router.post("/:id/approve", ...authApprovers as any, validate(approvePermitSchema), approvePermit);
router.post("/:id/reject", ...authApprovers as any, validate(approvePermitSchema), rejectPermit);

// Closure: SafetyOfficer/Admin/Auditor only
const authClosers = [authenticate, authorize(UserRole.ADMIN, UserRole.SAFETY_OFFICER, UserRole.AUDITOR)];
router.post("/:id/close", ...authClosers as any, closePermit);

export default router;

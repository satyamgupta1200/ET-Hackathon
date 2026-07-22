import { Router } from "express";
import { authenticate } from "../middlewares/authenticate.js";
import { authorize } from "../middlewares/authorize.js";
import { UserRole } from "shared-types";
import { validate } from "../middlewares/validate.js";
import {
  createIncidentSchema,
  updateIncidentSchema,
  updateIncidentStatusSchema,
  addCommentSchema
} from "../validators/incidentValidators.js";
import {
  getIncidents,
  getIncidentById,
  createIncident,
  updateIncident,
  updateIncidentStatus,
  addComment,
  rootCauseAnalysisProxy,
  summarizeIncident
} from "../controllers/incidentController.js";

const router: Router = Router();

// Read
router.get("/", authenticate as any, getIncidents);
router.get("/:id", authenticate as any, getIncidentById);

// Create / Edit
router.post("/", authenticate as any, validate(createIncidentSchema), createIncident);
router.patch("/:id", authenticate as any, validate(updateIncidentSchema), updateIncident);

// Comments
router.post("/:id/comments", authenticate as any, validate(addCommentSchema), addComment);

// Safety actions: SafetyOfficer / Admin only
const authSafety = [authenticate, authorize(UserRole.ADMIN, UserRole.SAFETY_OFFICER)];
router.patch("/:id/status", ...authSafety as any, validate(updateIncidentStatusSchema), updateIncidentStatus);
router.post("/:id/root-cause", ...authSafety as any, rootCauseAnalysisProxy);
router.post("/:id/summarize", ...authSafety as any, summarizeIncident);

export default router;

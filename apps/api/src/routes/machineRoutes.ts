import { Router } from "express";
import { authenticate } from "../middlewares/authenticate.js";
import { authorize } from "../middlewares/authorize.js";
import { UserRole } from "shared-types";
import {
  getMachines,
  getMachineById,
  createMachine,
  updateMachine,
  deleteMachine,
  getMaintenanceLogs,
  addMaintenanceLog
} from "../controllers/machineController.js";

const router: Router = Router();

// Read: all roles
router.get("/", authenticate as any, getMachines);
router.get("/:id", authenticate as any, getMachineById);
router.get("/:id/maintenance-logs", authenticate as any, getMaintenanceLogs);

// Mutations: Admin/SafetyOfficer only
const authMutations = [authenticate, authorize(UserRole.ADMIN, UserRole.SAFETY_OFFICER)];

router.post("/", ...authMutations as any, createMachine);
router.patch("/:id", ...authMutations as any, updateMachine);
router.delete("/:id", ...authMutations as any, deleteMachine);
router.post("/:id/maintenance-logs", ...authMutations as any, addMaintenanceLog);

export default router;

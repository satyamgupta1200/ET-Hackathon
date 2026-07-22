import { Router } from "express";
import { authenticate } from "../middlewares/authenticate.js";
import { authorize } from "../middlewares/authorize.js";
import { UserRole } from "shared-types";
import {
  getAllUsers,
  getUserById,
  updateUser,
  updateUserRole,
  deactivateUser,
  updateMe,
  updateMyPassword,
  updateMyNotificationPreferences
} from "../controllers/userController.js";

const router: Router = Router();

// Self endpoints
router.patch("/me", authenticate as any, updateMe);
router.patch("/me/password", authenticate as any, updateMyPassword);
router.patch("/me/notification-preferences", authenticate as any, updateMyNotificationPreferences);

// Admin endpoints
router.get("/", (authenticate as any), authorize(UserRole.ADMIN) as any, getAllUsers);
router.get("/:id", authenticate as any, authorize(UserRole.ADMIN) as any, getUserById);
router.patch("/:id", authenticate as any, authorize(UserRole.ADMIN) as any, updateUser);
router.patch("/:id/role", (authenticate as any), authorize(UserRole.ADMIN) as any, updateUserRole);
router.patch("/:id/deactivate", (authenticate as any), authorize(UserRole.ADMIN) as any, deactivateUser);

export default router;

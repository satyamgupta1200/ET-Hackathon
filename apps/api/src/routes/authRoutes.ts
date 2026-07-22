import { Router } from "express";
import { register, login, refresh, logout, me } from "../controllers/authController.js";
import { validate } from "../middlewares/validate.js";
import { registerSchema, loginSchema } from "../validators/authValidators.js";
import { authenticate } from "../middlewares/authenticate.js";

const router: Router = Router();

router.post("/register", validate(registerSchema), register);
router.post("/login", validate(loginSchema), login);
router.post("/refresh", refresh);
router.post("/logout", logout);
router.get("/me", authenticate as any, me);

export default router;

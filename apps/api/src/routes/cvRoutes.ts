import { Router } from "express";
import { authenticate } from "../middlewares/authenticate.js";
import { createViolationEvent } from "../controllers/cvController.js";

const router: Router = Router();

router.post("/violations", authenticate as any, createViolationEvent);

export default router;

import { Router } from "express";
import { authenticate } from "../middlewares/authenticate.js";
import { postSnapshot, getLatestSnapshot } from "../controllers/scadaController.js";

const router: Router = Router();

router.post("/snapshot", authenticate as any, postSnapshot);
router.get("/latest", authenticate as any, getLatestSnapshot);

export default router;

import { Router } from "express";
import { authenticate } from "../middlewares/authenticate.js";
import { sendMessage, getSessionHistory } from "../controllers/chatController.js";

const router: Router = Router();

router.post("/message", authenticate as any, sendMessage);
router.get("/sessions/:sessionId", authenticate as any, getSessionHistory);

export default router;

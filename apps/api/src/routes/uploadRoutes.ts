import { Router } from "express";
import { authenticate } from "../middlewares/authenticate.js";
import { upload, handleFileUpload } from "../controllers/uploadController.js";

const router: Router = Router();

// Endpoint for files upload
router.post("/", authenticate as any, upload.single("file") as any, handleFileUpload);

export default router;

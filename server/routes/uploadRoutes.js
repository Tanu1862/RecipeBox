import { Router } from "express";
import { protect } from "../middleware/authMiddleware.js";
import { uploadMultiple, uploadSingle } from "../middleware/uploadMiddleware.js";
import { cleanupUploadedImages, uploadMultipleImages, uploadSingleImage } from "../controllers/uploadController.js";

const router = Router();
router.post("/single", protect, uploadSingle, uploadSingleImage);
router.post("/multiple", protect, uploadMultiple, uploadMultipleImages);
router.delete("/cleanup", protect, cleanupUploadedImages);
export default router;

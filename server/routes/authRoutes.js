import { Router } from "express";
import { body } from "express-validator";
import { getMe, login, logout, register } from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";
import validateRequest from "../middleware/validateRequest.js";

const router = Router();
const emailRule = body("email").trim().notEmpty().withMessage("Email is required").isEmail().withMessage("Enter a valid email").normalizeEmail();

router.post(
  "/register",
  [
    body("name").trim().isLength({ min: 2, max: 80 }).withMessage("Name must be 2 to 80 characters"),
    body("username").trim().isLength({ min: 3, max: 30 }).withMessage("Username must be 3 to 30 characters").matches(/^[a-zA-Z0-9_]+$/).withMessage("Username may only contain letters, numbers, and underscores"),
    emailRule,
    body("password").isLength({ min: 6, max: 128 }).withMessage("Password must be 6 to 128 characters"),
  ],
  validateRequest,
  register,
);
router.post("/login", [emailRule, body("password").isLength({ min: 1, max: 128 }).withMessage("Password is required and must not exceed 128 characters")], validateRequest, login);
router.get("/me", protect, getMe);
router.post("/logout", logout);

export default router;

import { Router } from "express";
import { body } from "express-validator";
import { changePassword, getProfile, updateProfile } from "../controllers/userController.js";
import { getFollowers, getFollowing, getPublicProfile, getPublicUserRecipes } from "../controllers/followController.js";
import { optionalAuth, protect } from "../middleware/authMiddleware.js";
import { param } from "express-validator";
import validateRequest from "../middleware/validateRequest.js";

const router = Router();
router.get("/profile", protect, getProfile);
router.put(
  "/profile",
  protect,
  [
    body("name").optional().trim().isLength({ min: 2, max: 80 }).withMessage("Name must be 2 to 80 characters"),
    body("username").optional().trim().isLength({ min: 3, max: 30 }).withMessage("Username must be 3 to 30 characters").matches(/^[a-zA-Z0-9_]+$/).withMessage("Username may only contain letters, numbers, and underscores"),
    body("bio").optional().trim().isLength({ max: 300 }).withMessage("Bio cannot exceed 300 characters"),
    body("avatar").optional({ checkFalsy: true }).trim().isURL({ require_protocol: true }).withMessage("Avatar must be a valid URL"),
  ],
  validateRequest,
  updateProfile,
);
router.put(
  "/change-password",
  protect,
  [
    body("currentPassword").isLength({ min: 1, max: 128 }).withMessage("Current password is required and must not exceed 128 characters"),
    body("newPassword").isLength({ min: 6, max: 128 }).withMessage("New password must be 6 to 128 characters"),
  ],
  validateRequest,
  changePassword,
);
router.get("/:userId/followers", optionalAuth, param("userId").isMongoId().withMessage("Invalid user ID"), validateRequest, getFollowers);
router.get("/:userId/following", optionalAuth, param("userId").isMongoId().withMessage("Invalid user ID"), validateRequest, getFollowing);
router.get("/:username/recipes", optionalAuth, param("username").matches(/^[a-zA-Z0-9_]{3,30}$/).withMessage("Invalid username"), validateRequest, getPublicUserRecipes);
router.get("/:username", optionalAuth, param("username").matches(/^[a-zA-Z0-9_]{3,30}$/).withMessage("Invalid username"), validateRequest, getPublicProfile);

export default router;

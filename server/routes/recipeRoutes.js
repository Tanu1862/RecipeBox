import { Router } from "express";
import { createRecipe, deleteRecipe, getMyRecipes, getRecipeByIdOrSlug, getRecipes, updateRecipe, updateRecipeStatus } from "../controllers/recipeController.js";
import { optionalAuth, protect } from "../middleware/authMiddleware.js";
import validateRequest from "../middleware/validateRequest.js";
import { createRecipeValidation, recipeStatusValidation, updateRecipeValidation } from "../validators/recipeValidators.js";

const router = Router();
router.get("/my-recipes", protect, getMyRecipes);
router.post("/", protect, createRecipeValidation, validateRequest, createRecipe);
router.get("/", getRecipes);
router.get("/:idOrSlug", optionalAuth, getRecipeByIdOrSlug);
router.put("/:id", protect, updateRecipeValidation, validateRequest, updateRecipe);
router.delete("/:id", protect, deleteRecipe);
router.patch("/:id/status", protect, recipeStatusValidation, validateRequest, updateRecipeStatus);
export default router;

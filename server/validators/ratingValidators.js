import { body, param } from "express-validator";
export const recipeRatingIdValidation = [param("recipeId").isMongoId().withMessage("Invalid recipe ID")];
export const ratingValidation = [...recipeRatingIdValidation, body("value").isInt({ min: 1, max: 5 }).withMessage("Rating must be between 1 and 5").toInt(), body("review").optional().trim().isLength({ max: 1500 }).withMessage("Review cannot exceed 1500 characters")];

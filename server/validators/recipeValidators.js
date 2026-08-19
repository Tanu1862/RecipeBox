import { body } from "express-validator";

const common = (isUpdate = false) => [
  body("title")[isUpdate ? "optional" : "notEmpty"]().trim().isLength({ min: 3, max: 120 }).withMessage("Title must be 3 to 120 characters"),
  body("description")[isUpdate ? "optional" : "notEmpty"]().trim().isLength({ min: 20, max: 3000 }).withMessage("Description must be 20 to 3000 characters"),
  body("difficulty").optional().isIn(["Easy", "Medium", "Hard"]).withMessage("Difficulty must be Easy, Medium, or Hard"),
  body("preparationTime").optional().isFloat({ min: 0 }).withMessage("Preparation time cannot be negative").toFloat(),
  body("cookingTime").optional().isFloat({ min: 0 }).withMessage("Cooking time cannot be negative").toFloat(),
  body("servings").optional().isInt({ min: 1 }).withMessage("Servings must be at least 1").toInt(),
  body("tags").optional().isArray({ max: 10 }).withMessage("Tags must be an array with at most 10 items"),
  body("additionalImages").optional().isArray({ max: 4 }).withMessage("Maximum 4 additional images are allowed"),
  isUpdate ? body("ingredients").optional().isArray().withMessage("Ingredients must be an array") : body("ingredients").isArray().withMessage("Ingredients must be an array"),
  isUpdate ? body("instructions").optional().isArray().withMessage("Instructions must be an array") : body("instructions").isArray().withMessage("Instructions must be an array"),
  body("nutritionalInfo.*").optional().isFloat({ min: 0 }).withMessage("Nutritional values cannot be negative").toFloat(),
  body("status").optional().isIn(["draft", "published"]).withMessage("Status must be draft or published"),
];

export const createRecipeValidation = common(false);
export const updateRecipeValidation = common(true);
export const recipeStatusValidation = [body("status").isIn(["draft", "published"]).withMessage("Status must be draft or published")];

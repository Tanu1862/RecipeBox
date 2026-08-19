import{body,param,query}from"express-validator";const date=v=>/^\d{4}-\d{2}-\d{2}$/.test(v);
export const getMealPlanValidation=[query("weekStart").optional().custom(date).withMessage("weekStart must use YYYY-MM-DD")];
export const mealValidation=[body("weekStartDate").custom(date).withMessage("weekStartDate must use YYYY-MM-DD"),body("date").custom(date).withMessage("date must use YYYY-MM-DD"),body("mealType").isIn(["Breakfast","Lunch","Dinner","Snack"]).withMessage("Invalid meal type"),body("recipeId").isMongoId().withMessage("Invalid recipe ID"),body("notes").optional().trim().isLength({max:300}).withMessage("Notes cannot exceed 300 characters")];
export const fullPlanValidation=[body("weekStartDate").custom(date).withMessage("weekStartDate must use YYYY-MM-DD"),body("meals").isArray({max:50}).withMessage("Meals must be an array with at most 50 items")];
export const mealIdValidation=[param("mealId").isMongoId().withMessage("Invalid meal ID")];

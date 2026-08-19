import{body,param}from"express-validator";
export const cookbookIdValidation=[param("id").isMongoId().withMessage("Invalid cookbook ID")];
export const createCookbookValidation=[body("title").trim().isLength({min:2,max:80}).withMessage("Title must be 2 to 80 characters"),body("description").optional().trim().isLength({max:500}).withMessage("Description cannot exceed 500 characters"),body("isPrivate").optional().isBoolean().withMessage("isPrivate must be boolean")];
export const updateCookbookValidation=[...cookbookIdValidation,body("title").optional().trim().isLength({min:2,max:80}).withMessage("Title must be 2 to 80 characters"),body("description").optional().trim().isLength({max:500}).withMessage("Description cannot exceed 500 characters"),body("isPrivate").optional().isBoolean().withMessage("isPrivate must be boolean")];
export const cookbookRecipeValidation=[param("id").isMongoId().withMessage("Invalid cookbook ID"),param("recipeId").isMongoId().withMessage("Invalid recipe ID")];

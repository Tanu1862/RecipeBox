import { body, param } from "express-validator";
export const recipeCommentValidation = [param("recipeId").isMongoId().withMessage("Invalid recipe ID"), body("text").trim().isLength({ min: 1, max: 1000 }).withMessage("Comment must be 1 to 1000 characters")];
export const commentIdValidation = [param("commentId").isMongoId().withMessage("Invalid comment ID")];
export const updateCommentValidation = [...commentIdValidation, body("text").trim().isLength({ min: 1, max: 1000 }).withMessage("Comment must be 1 to 1000 characters")];
export const replyValidation = [...commentIdValidation, body("text").trim().isLength({ min: 1, max: 1000 }).withMessage("Reply must be 1 to 1000 characters")];

import { param } from "express-validator";
export const userIdValidation = [param("userId").isMongoId().withMessage("Invalid user ID")];

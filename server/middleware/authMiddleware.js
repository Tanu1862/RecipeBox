import jwt from "jsonwebtoken";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "./asyncHandler.js";

export const protect = asyncHandler(async (req, _res, next) => {
  const authorization = req.headers.authorization;
  if (!authorization?.startsWith("Bearer ")) {
    throw new ApiError(401, "Authentication token is required");
  }

  const token = authorization.slice(7).trim();
  if (!token || token === "null" || token === "undefined") {
    throw new ApiError(401, "Authentication token is required");
  }
  const secret = process.env.JWT_SECRET;
  if (!secret?.trim()) {
    throw new ApiError(500, "Server authentication configuration error");
  }

  const decoded = jwt.verify(token, secret);
  const user = await User.findById(decoded.id);
  if (!user) throw new ApiError(401, "User belonging to this token no longer exists");
  if (!user.isActive) throw new ApiError(403, "This account is inactive");

  req.user = user;
  next();
});

export const authorize = (...roles) => (req, _res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return next(new ApiError(403, "You are not authorized to perform this action"));
  }
  next();
};

export const optionalAuth = asyncHandler(async (req, _res, next) => {
  const authorization = req.headers.authorization;
  if (!authorization) return next();
  if (!authorization.startsWith("Bearer ")) throw new ApiError(401, "Invalid authentication token format");
  const token = authorization.slice(7).trim();
  if (!token || token === "null" || token === "undefined") throw new ApiError(401, "Invalid authentication token");
  const secret = process.env.JWT_SECRET;
  if (!secret?.trim()) {
    throw new ApiError(500, "Server authentication configuration error");
  }
  const decoded = jwt.verify(token, secret);
  const user = await User.findById(decoded.id);
  if (!user || !user.isActive) throw new ApiError(401, "Authentication token is no longer valid");
  req.user = user;
  next();
});

import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../middleware/asyncHandler.js";
import { safeUser } from "./authController.js";

export const getProfile = asyncHandler(async (req, res) => {
  res.json({ success: true, message: "Profile retrieved", data: { user: safeUser(req.user) } });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, username, bio, avatar } = req.body;
  if (username && username.toLowerCase() !== req.user.username) {
    if (await User.exists({ username: username.toLowerCase(), _id: { $ne: req.user._id } })) {
      throw new ApiError(409, "Username is already in use");
    }
    req.user.username = username.toLowerCase();
  }
  if (name !== undefined) req.user.name = name;
  if (bio !== undefined) req.user.bio = bio;
  if (avatar !== undefined) req.user.avatar = avatar;
  await req.user.save();

  res.json({ success: true, message: "Profile updated", data: { user: safeUser(req.user) } });
});

export const changePassword = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select("+password");
  if (!(await user.comparePassword(req.body.currentPassword))) {
    throw new ApiError(401, "Current password is incorrect");
  }
  if (req.body.currentPassword === req.body.newPassword) {
    throw new ApiError(400, "New password must be different from the current password");
  }
  user.password = req.body.newPassword;
  await user.save();
  res.json({ success: true, message: "Password changed successfully", data: {} });
});

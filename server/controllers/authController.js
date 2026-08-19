import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import generateToken from "../utils/generateToken.js";
import asyncHandler from "../middleware/asyncHandler.js";
import { ensureDefaultCookbook } from "../services/cookbookService.js";

const safeUser = (user) => ({
  id: user._id,
  name: user.name,
  username: user.username,
  email: user.email,
  avatar: user.avatar,
  bio: user.bio,
  role: user.role,
  followersCount: user.followersCount,
  followingCount: user.followingCount,
  createdAt: user.createdAt,
});

export const register = asyncHandler(async (req, res) => {
  const { name, username, email, password } = req.body;
  const normalizedEmail = email.toLowerCase();
  const normalizedUsername = username.toLowerCase();

  if (await User.exists({ email: normalizedEmail })) throw new ApiError(409, "Email is already in use");
  if (await User.exists({ username: normalizedUsername })) throw new ApiError(409, "Username is already in use");

  const user = await User.create({ name, username: normalizedUsername, email: normalizedEmail, password });
  try { await ensureDefaultCookbook(user._id); } catch (error) { await user.deleteOne(); throw error; }
  res.status(201).json({
    success: true,
    message: "Registration successful",
    data: { user: safeUser(user), token: generateToken(user._id) },
  });
});

export const login = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email.toLowerCase() }).select("+password");
  if (!user || !(await user.comparePassword(req.body.password))) {
    throw new ApiError(401, "Invalid email or password");
  }
  if (!user.isActive) throw new ApiError(403, "This account is inactive");

  res.json({
    success: true,
    message: "Login successful",
    data: { user: safeUser(user), token: generateToken(user._id) },
  });
});

export const getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, message: "Current user retrieved", data: { user: safeUser(req.user) } });
});

export const logout = (_req, res) => {
  res.json({ success: true, message: "Logout successful", data: {} });
};

export { safeUser };

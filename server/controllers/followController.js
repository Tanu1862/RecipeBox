import Follow from "../models/Follow.js";
import User from "../models/User.js";
import Recipe from "../models/Recipe.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../middleware/asyncHandler.js";
import { escapeRegex, pagination, paginationData } from "../utils/queryHelpers.js";
import { createNotificationSafe } from "../services/notificationService.js";

const safeFields = "name username avatar bio followersCount followingCount";
const targetUser = async id => {
  const user = await User.findOne({ _id: id, isActive: true });
  if (!user) throw new ApiError(404, "User not found");
  return user;
};

export const followUser = asyncHandler(async (req, res) => {
  if (String(req.user._id) === req.params.userId) throw new ApiError(400, "You cannot follow yourself");
  await targetUser(req.params.userId);
  let follow;
  try { follow = await Follow.create({ follower: req.user._id, following: req.params.userId }); }
  catch (error) { if (error.code === 11000) throw new ApiError(409, "You already follow this user"); throw error; }
  let currentIncremented = false;
  try {
    await User.updateOne({ _id: req.user._id }, { $inc: { followingCount: 1 } }); currentIncremented = true;
    await User.updateOne({ _id: req.params.userId }, { $inc: { followersCount: 1 } });
  } catch (error) {
    if (currentIncremented) await User.updateOne({ _id: req.user._id }, [{ $set: { followingCount: { $max: [0, { $subtract: ["$followingCount", 1] }] } } }]);
    await follow.deleteOne(); throw error;
  }
  const [current, target] = await Promise.all([User.findById(req.user._id), User.findById(req.params.userId)]);
  await createNotificationSafe({ recipient: target._id, sender: req.user._id, type: "new_follower", message: `${req.user.name} started following you` });
  res.status(201).json({ success: true, message: "User followed", data: { isFollowing: true, followersCount: target.followersCount, followingCount: current.followingCount } });
});

export const unfollowUser = asyncHandler(async (req, res) => {
  if (String(req.user._id) === req.params.userId) throw new ApiError(400, "You cannot unfollow yourself");
  await targetUser(req.params.userId);
  const removed = await Follow.findOneAndDelete({ follower: req.user._id, following: req.params.userId });
  if (!removed) {
    const target = await User.findById(req.params.userId);
    return res.json({ success: true, message: "You were not following this user", data: { isFollowing: false, followersCount: target.followersCount } });
  }
  let currentDecremented = false;
  try {
    await User.updateOne({ _id: req.user._id }, [{ $set: { followingCount: { $max: [0, { $subtract: ["$followingCount", 1] }] } } }]); currentDecremented = true;
    await User.updateOne({ _id: req.params.userId }, [{ $set: { followersCount: { $max: [0, { $subtract: ["$followersCount", 1] }] } } }]);
  } catch (error) {
    if (currentDecremented) await User.updateOne({ _id: req.user._id }, { $inc: { followingCount: 1 } });
    await Follow.updateOne({ follower: req.user._id, following: req.params.userId }, { $setOnInsert: { follower: req.user._id, following: req.params.userId } }, { upsert: true });
    throw error;
  }
  const [current, target] = await Promise.all([User.findById(req.user._id), User.findById(req.params.userId)]);
  res.json({ success: true, message: "User unfollowed", data: { isFollowing: false, followersCount: target.followersCount, followingCount: current.followingCount } });
});

export const getFollowStatus = asyncHandler(async (req, res) => {
  await targetUser(req.params.userId);
  const isFollowing = req.user ? Boolean(await Follow.exists({ follower: req.user._id, following: req.params.userId })) : false;
  res.json({ success: true, message: "Follow status retrieved", data: { isFollowing } });
});

const relationshipList = direction => asyncHandler(async (req, res) => {
  await targetUser(req.params.userId);
  const { page, limit } = pagination(req.query);
  const match = direction === "followers" ? { following: req.params.userId } : { follower: req.params.userId };
  const ref = direction === "followers" ? "follower" : "following";
  let ids = await Follow.find(match).select(ref).lean();
  ids = ids.map(item => item[ref]);
  const userFilter = { _id: { $in: ids }, isActive: true };
  if (req.query.search?.trim()) { const regex = new RegExp(escapeRegex(req.query.search.trim()), "i"); userFilter.$or = [{ name: regex }, { username: regex }]; }
  const [users, total] = await Promise.all([User.find(userFilter).select(safeFields).sort({ username: 1 }).skip((page - 1) * limit).limit(limit).lean(), User.countDocuments(userFilter)]);
  let followingSet = new Set();
  if (req.user && users.length) followingSet = new Set((await Follow.find({ follower: req.user._id, following: { $in: users.map(user => user._id) } }).select("following").lean()).map(item => String(item.following)));
  const result = users.map(user => ({ ...user, isFollowing: followingSet.has(String(user._id)) }));
  res.json({ success: true, message: `${direction} retrieved`, data: { users: result, pagination: paginationData(page, limit, total) } });
});
export const getFollowers = relationshipList("followers");
export const getFollowing = relationshipList("following");

export const getPublicProfile = asyncHandler(async (req, res) => {
  const user = await User.findOne({ username: req.params.username.toLowerCase(), isActive: true }).select(`${safeFields} role createdAt`).lean();
  if (!user) throw new ApiError(404, "User not found");
  const [recipesCount, isFollowing] = await Promise.all([
    Recipe.countDocuments({ author: user._id, status: "published" }),
    req.user ? Follow.exists({ follower: req.user._id, following: user._id }) : false,
  ]);
  res.json({ success: true, message: "Public profile retrieved", data: { user: { ...user, joinedAt: user.createdAt, recipesCount, isFollowing: Boolean(isFollowing) } } });
});

export const getPublicUserRecipes = asyncHandler(async (req, res) => {
  const user = await User.findOne({ username: req.params.username.toLowerCase(), isActive: true }).select("_id");
  if (!user) throw new ApiError(404, "User not found");
  const { page, limit } = pagination(req.query);
  const filter = { author: user._id, status: "published" };
  const [recipes, total] = await Promise.all([Recipe.find(filter).populate("author", "name username avatar").sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit), Recipe.countDocuments(filter)]);
  res.json({ success: true, message: "Published recipes retrieved", data: { recipes, pagination: paginationData(page, limit, total) } });
});

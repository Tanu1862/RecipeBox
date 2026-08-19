import Follow from "../models/Follow.js";
import Recipe from "../models/Recipe.js";
import User from "../models/User.js";
import asyncHandler from "../middleware/asyncHandler.js";
import { pagination, paginationData } from "../utils/queryHelpers.js";

export const getFeed = asyncHandler(async (req, res) => {
  const { page, limit } = pagination(req.query);
  const activeAuthorIds = await User.distinct("_id", { isActive: true });
  const activeSet = new Set(activeAuthorIds.map(String));
  const following = (await Follow.find({ follower: req.user._id }).select("following").lean()).map(item => item.following).filter(id => activeSet.has(String(id)));
  let filter = { status: "published", author: { $in: following } };
  let total = following.length ? await Recipe.countDocuments(filter) : 0;
  const fallbackUsed = total === 0;
  let sort = { createdAt: -1 };
  if (fallbackUsed) {
    filter = { status: "published", author: { $in: activeAuthorIds, $ne: req.user._id } };
    total = await Recipe.countDocuments(filter);
    sort = { averageRating: -1, ratingCount: -1, commentsCount: -1, createdAt: -1 };
  }
  const recipes = await Recipe.find(filter).populate("author", "name username avatar followersCount").sort(sort).skip((page - 1) * limit).limit(limit);
  res.json({ success: true, message: fallbackUsed ? "Recommended recipes retrieved" : "Personalized feed retrieved", data: { recipes, fallbackUsed, pagination: paginationData(page, limit, total) } });
});

import mongoose from "mongoose";
import Rating from "../models/Rating.js";
import Recipe from "../models/Recipe.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../middleware/asyncHandler.js";
import { recalculateRating } from "../services/ratingService.js";
import { pagination, paginationData } from "../utils/queryHelpers.js";
import { createNotificationSafe } from "../services/notificationService.js";

const publishedRecipe = async id => {
  const recipe = await Recipe.findOne({ _id: id, status: "published" });
  if (!recipe) throw new ApiError(404, "Published recipe not found");
  return recipe;
};

export const setRating = asyncHandler(async (req, res) => {
  const recipe = await publishedRecipe(req.params.recipeId);
  if (String(recipe.author) === String(req.user._id)) throw new ApiError(403, "You cannot rate your own recipe");
  const existingRating = await Rating.exists({ recipe: recipe._id, user: req.user._id });
  const rating = await Rating.findOneAndUpdate(
    { recipe: recipe._id, user: req.user._id },
    { value: req.body.value, review: req.body.review || "" },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
  ).populate("user", "name username avatar");
  const summary = await recalculateRating(recipe._id);
  if (!existingRating) await createNotificationSafe({ recipient: recipe.author, sender: req.user._id, type: "rating", recipe: recipe._id, message: `${req.user.name} rated ${recipe.title} ${req.body.value} stars` });
  res.json({ success: true, message: "Rating saved", data: { rating, summary } });
});

export const removeRating = asyncHandler(async (req, res) => {
  await publishedRecipe(req.params.recipeId);
  const rating = await Rating.findOneAndDelete({ recipe: req.params.recipeId, user: req.user._id });
  if (!rating) throw new ApiError(404, "You have not rated this recipe");
  const summary = await recalculateRating(req.params.recipeId);
  res.json({ success: true, message: "Rating removed", data: { summary } });
});

export const getRatings = asyncHandler(async (req, res) => {
  await publishedRecipe(req.params.recipeId);
  const { page, limit } = pagination(req.query);
  const recipeId = new mongoose.Types.ObjectId(req.params.recipeId);
  const [reviews, totalReviews, distributionRows, currentUserRating] = await Promise.all([
    Rating.find({ recipe: recipeId, review: { $ne: "" } }).populate("user", "name username avatar").sort({ updatedAt: -1 }).skip((page - 1) * limit).limit(limit),
    Rating.countDocuments({ recipe: recipeId, review: { $ne: "" } }),
    Rating.aggregate([{ $match: { recipe: recipeId } }, { $group: { _id: "$value", count: { $sum: 1 } } }]),
    req.user ? Rating.findOne({ recipe: recipeId, user: req.user._id }) : null,
  ]);
  const recipe = await Recipe.findById(recipeId).select("averageRating ratingCount");
  const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }; distributionRows.forEach(row => { distribution[row._id] = row.count; });
  res.json({ success: true, message: "Ratings retrieved", data: { summary: { averageRating: recipe.averageRating, ratingCount: recipe.ratingCount, distribution }, reviews, currentUserRating, pagination: paginationData(page, limit, totalReviews) } });
});

export const getMyRating = asyncHandler(async (req, res) => {
  await publishedRecipe(req.params.recipeId);
  const rating = await Rating.findOne({ recipe: req.params.recipeId, user: req.user._id });
  res.json({ success: true, message: "Your rating retrieved", data: { rating } });
});

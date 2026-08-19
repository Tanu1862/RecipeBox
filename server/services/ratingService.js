import mongoose from "mongoose";
import Rating from "../models/Rating.js";
import Recipe from "../models/Recipe.js";

export const recalculateRating = async recipeId => {
  const [summary] = await Rating.aggregate([
    { $match: { recipe: new mongoose.Types.ObjectId(recipeId) } },
    { $group: { _id: null, average: { $avg: "$value" }, count: { $sum: 1 } } },
  ]);
  const averageRating = summary ? Math.round(summary.average * 10) / 10 : 0;
  const ratingCount = summary?.count || 0;
  await Recipe.findByIdAndUpdate(recipeId, { averageRating, ratingCount });
  return { averageRating, ratingCount };
};

import mongoose from "mongoose";
import slugify from "slugify";
import Recipe from "../models/Recipe.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../middleware/asyncHandler.js";
import { deleteMultipleCloudinaryImages } from "../services/cloudinaryService.js";
import User from "../models/User.js";
import { commaList, escapeRegex, pagination, paginationData } from "../utils/queryHelpers.js";
import Comment from "../models/Comment.js";
import Rating from "../models/Rating.js";
import Cookbook from "../models/Cookbook.js";
import MealPlan from "../models/MealPlan.js";
import Notification from "../models/Notification.js";

const publicAuthor = "name username avatar";
const ownerOrAdmin = (recipe, user) => String(recipe.author?._id || recipe.author) === String(user._id) || user.role === "admin";

const makeUniqueSlug = async (title, excludeId) => {
  const base = slugify(title, { lower: true, strict: true, trim: true }) || "recipe";
  let candidate = base;
  let suffix = 2;
  while (await Recipe.exists({ slug: candidate, ...(excludeId ? { _id: { $ne: excludeId } } : {}) })) candidate = `${base}-${suffix++}`;
  return candidate;
};

const normalize = (body) => {
  const payload = { ...body };
  delete payload.author; delete payload.slug; delete payload.totalTime;
  delete payload.averageRating; delete payload.ratingCount; delete payload.commentsCount; delete payload.savesCount;
  delete payload.publishedAt; delete payload.isPremium;
  if (payload.ingredients) payload.ingredients = payload.ingredients.map(item => ({
    name: String(item.name || "").trim().toLowerCase(),
    ...(item.quantity !== "" && item.quantity != null ? { quantity: Number(item.quantity) } : {}),
    unit: String(item.unit || "").trim(), notes: String(item.notes || "").trim(),
  })).filter(item => item.name);
  if (payload.instructions) payload.instructions = payload.instructions.map((item, index) => ({
    stepNumber: index + 1, description: String(item.description || "").trim(), ...(item.image?.url ? { image: item.image } : {}),
  })).filter(item => item.description);
  if (payload.tags) payload.tags = [...new Set(payload.tags.map(tag => String(tag).trim().toLowerCase()).filter(Boolean))].slice(0, 10);
  return payload;
};

const assertPublishable = (recipe) => {
  const errors = [];
  if (!recipe.title || recipe.title.trim().length < 3) errors.push("A valid title is required");
  if (!recipe.description || recipe.description.trim().length < 20) errors.push("A description of at least 20 characters is required");
  if (!recipe.coverImage?.url || !recipe.coverImage?.publicId) errors.push("A cover image is required");
  if (!recipe.ingredients?.some(item => item.name)) errors.push("At least one ingredient is required");
  if (!recipe.instructions?.some(item => item.description)) errors.push("At least one instruction is required");
  if (!recipe.category?.trim()) errors.push("A category is required");
  if (!["Easy", "Medium", "Hard"].includes(recipe.difficulty)) errors.push("A valid difficulty is required");
  if (!recipe.servings || recipe.servings < 1) errors.push("Servings must be at least 1");
  if (errors.length) throw new ApiError(422, "Recipe is not ready to publish", errors.map(message => ({ message })));
};

const imageIds = recipe => [
  recipe.coverImage?.publicId,
  ...(recipe.additionalImages || []).map(image => image.publicId),
  ...(recipe.instructions || []).map(step => step.image?.publicId),
].filter(Boolean);

const assertOwnedImages = (payload, user) => {
  const prefix = `recipebox/users/${user._id}/recipes/`;
  const ids = imageIds(payload);
  if (ids.some(id => !id.startsWith(prefix))) throw new ApiError(400, "Recipe images must come from your RecipeBox upload folder");
};

export const createRecipe = asyncHandler(async (req, res) => {
  const payload = normalize(req.body);
  payload.author = req.user._id;
  assertOwnedImages(payload, req.user);
  payload.slug = await makeUniqueSlug(payload.title);
  const recipe = new Recipe(payload);
  if (recipe.status === "published") assertPublishable(recipe);
  await recipe.save();
  await recipe.populate("author", publicAuthor);
  res.status(201).json({ success: true, message: "Recipe created successfully", data: { recipe } });
});

export const getRecipes = asyncHandler(async (req, res) => {
  const { page, limit } = pagination(req.query);
  const includeIngredients = commaList(req.query.includeIngredients);
  const excludeIngredients = commaList(req.query.excludeIngredients);
  const tags = commaList(req.query.tags);
  const search = String(req.query.search || "").trim();
  const category = String(req.query.category || "").trim();
  const cuisine = String(req.query.cuisine || "").trim();
  const difficulty = ["Easy", "Medium", "Hard"].find(value => value.toLowerCase() === String(req.query.difficulty || "").trim().toLowerCase()) || "";
  const maxTime = req.query.maxTime === undefined || String(req.query.maxTime).trim() === "" ? null : Number(req.query.maxTime);
  const minRating = req.query.minRating === undefined || String(req.query.minRating).trim() === "" ? null : Number(req.query.minRating);
  const sortName = ["newest", "oldest", "rating", "popular", "fastest"].includes(req.query.sort) ? req.query.sort : "newest";
  const activeAuthorIds = await User.distinct("_id", { isActive: true });
  const conditions = [{ status: "published" }, { author: { $in: activeAuthorIds } }];
  if (search) {
    const regex = new RegExp(escapeRegex(search), "i");
    conditions.push({ $or: [{ title: regex }, { description: regex }, { "ingredients.name": regex }, { tags: regex }, { category: regex }, { cuisine: regex }] });
  }
  includeIngredients.forEach(item => conditions.push({ "ingredients.name": new RegExp(escapeRegex(item), "i") }));
  if (excludeIngredients.length) conditions.push({ $nor: excludeIngredients.map(item => ({ "ingredients.name": new RegExp(escapeRegex(item), "i") })) });
  if (tags.length) conditions.push({ tags: { $all: tags } });
  if (category) conditions.push({ category: new RegExp(`^${escapeRegex(category)}$`, "i") });
  if (cuisine) conditions.push({ cuisine: new RegExp(`^${escapeRegex(cuisine)}$`, "i") });
  if (difficulty) conditions.push({ difficulty });
  if (Number.isFinite(maxTime) && maxTime >= 0) conditions.push({ totalTime: { $lte: maxTime } });
  if (Number.isFinite(minRating) && minRating >= 0) conditions.push({ averageRating: { $gte: minRating } });
  if (req.query.author) {
    let authorId = mongoose.isValidObjectId(req.query.author) ? req.query.author : null;
    if (!authorId) authorId = (await User.findOne({ username: req.query.author.toLowerCase(), isActive: true }).select("_id"))?._id;
    conditions.push({ author: authorId || null });
  }
  const filter = { $and: conditions };
  const sorts = {
    newest: { createdAt: -1 }, oldest: { createdAt: 1 }, rating: { averageRating: -1, ratingCount: -1, createdAt: -1 },
    popular: { savesCount: -1, commentsCount: -1, ratingCount: -1, createdAt: -1 }, fastest: { totalTime: 1, createdAt: -1 },
  };
  const sort = sorts[sortName];
  const [recipes, total] = await Promise.all([
    Recipe.find(filter).populate("author", publicAuthor).sort(sort).skip((page - 1) * limit).limit(limit),
    Recipe.countDocuments(filter),
  ]);
  const appliedFilters = { search, includeIngredients, excludeIngredients, tags, category, cuisine, difficulty, maxTime: Number.isFinite(maxTime) && maxTime >= 0 ? maxTime : "", minRating: Number.isFinite(minRating) && minRating >= 0 ? minRating : "", sort: sortName, author: req.query.author || "" };
  res.json({ success: true, message: "Recipes retrieved", data: { recipes, filters: appliedFilters, pagination: paginationData(page, limit, total) } });
});

export const getMyRecipes = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 12));
  const filter = { author: req.user._id };
  if (["draft", "published"].includes(req.query.status)) filter.status = req.query.status;
  const [recipes, total] = await Promise.all([
    Recipe.find(filter).populate("author", publicAuthor).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Recipe.countDocuments(filter),
  ]);
  res.json({ success: true, message: "Your recipes were retrieved", data: { recipes, pagination: { page, limit, total, pages: Math.ceil(total / limit) } } });
});

export const getRecipeByIdOrSlug = asyncHandler(async (req, res) => {
  const value = req.params.idOrSlug;
  const filter = mongoose.isValidObjectId(value) ? { _id: value } : { slug: value.toLowerCase() };
  const recipe = await Recipe.findOne(filter).populate("author", publicAuthor);
  if (!recipe) throw new ApiError(404, "Recipe not found");
  if (recipe.status === "draft" && (!req.user || !ownerOrAdmin(recipe, req.user))) throw new ApiError(404, "Recipe not found");
  res.json({ success: true, message: "Recipe retrieved", data: { recipe } });
});

export const updateRecipe = asyncHandler(async (req, res) => {
  const recipe = await Recipe.findById(req.params.id);
  if (!recipe) throw new ApiError(404, "Recipe not found");
  if (!ownerOrAdmin(recipe, req.user)) throw new ApiError(403, "You may only edit your own recipes");
  const previousImages = imageIds(recipe);
  const payload = normalize(req.body);
  assertOwnedImages(payload, req.user);
  if (payload.title && payload.title !== recipe.title) payload.slug = await makeUniqueSlug(payload.title, recipe._id);
  Object.assign(recipe, payload);
  if (recipe.status === "published") assertPublishable(recipe);
  await recipe.save();
  const retained = new Set(imageIds(recipe));
  const cleanup = await deleteMultipleCloudinaryImages(previousImages.filter(id => !retained.has(id)));
  await recipe.populate("author", publicAuthor);
  res.json({ success: true, message: "Recipe updated successfully", data: { recipe, imageCleanup: cleanup } });
});

export const deleteRecipe = asyncHandler(async (req, res) => {
  const recipe = await Recipe.findById(req.params.id);
  if (!recipe) throw new ApiError(404, "Recipe not found");
  if (!ownerOrAdmin(recipe, req.user)) throw new ApiError(403, "You may only delete your own recipes");
  const cleanup = await deleteMultipleCloudinaryImages(imageIds(recipe));
  await Promise.all([
    Comment.deleteMany({ recipe: recipe._id }), Rating.deleteMany({ recipe: recipe._id }),
    Cookbook.updateMany({ recipes: recipe._id }, { $pull: { recipes: recipe._id } }),
    MealPlan.updateMany({ "meals.recipe": recipe._id }, { $pull: { meals: { recipe: recipe._id } } }),
    Notification.deleteMany({ recipe: recipe._id }),
  ]);
  await recipe.deleteOne();
  const failed = cleanup.filter(item => !item.deleted && !item.skipped);
  res.json({ success: true, message: failed.length ? "Recipe deleted; some remote images could not be removed" : "Recipe deleted successfully", data: { imageCleanup: cleanup } });
});

export const updateRecipeStatus = asyncHandler(async (req, res) => {
  const recipe = await Recipe.findById(req.params.id);
  if (!recipe) throw new ApiError(404, "Recipe not found");
  if (!ownerOrAdmin(recipe, req.user)) throw new ApiError(403, "You may only change your own recipes");
  if (req.body.status === "published") assertPublishable(recipe);
  recipe.status = req.body.status;
  await recipe.save();
  await recipe.populate("author", publicAuthor);
  res.json({ success: true, message: `Recipe moved to ${recipe.status}`, data: { recipe } });
});

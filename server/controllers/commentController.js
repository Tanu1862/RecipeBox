import Comment from "../models/Comment.js";
import Recipe from "../models/Recipe.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../middleware/asyncHandler.js";
import { pagination, paginationData } from "../utils/queryHelpers.js";
import { createNotificationSafe } from "../services/notificationService.js";

const userFields = "name username avatar";
const publishedRecipe = async id => {
  const recipe = await Recipe.findOne({ _id: id, status: "published" });
  if (!recipe) throw new ApiError(404, "Published recipe not found");
  return recipe;
};
const present = comment => {
  const value = comment.toObject ? comment.toObject() : comment;
  return value.isDeleted ? { ...value, text: "Comment deleted" } : value;
};

export const addComment = asyncHandler(async (req, res) => {
  const recipe = await publishedRecipe(req.params.recipeId);
  const comment = await Comment.create({ recipe: req.params.recipeId, user: req.user._id, text: req.body.text });
  await Recipe.updateOne({ _id: req.params.recipeId }, { $inc: { commentsCount: 1 } });
  await comment.populate("user", userFields);
  await createNotificationSafe({ recipient: recipe.author, sender: req.user._id, type: "comment", recipe: recipe._id, comment: comment._id, message: `${req.user.name} commented on ${recipe.title}` });
  res.status(201).json({ success: true, message: "Comment added", data: { comment } });
});

export const addReply = asyncHandler(async (req, res) => {
  const parent = await Comment.findById(req.params.commentId);
  if (!parent) throw new ApiError(404, "Parent comment not found");
  if (parent.parentComment) throw new ApiError(400, "Replies may only be added to top-level comments");
  await publishedRecipe(parent.recipe);
  const reply = await Comment.create({ recipe: parent.recipe, user: req.user._id, text: req.body.text, parentComment: parent._id });
  await Recipe.updateOne({ _id: parent.recipe }, { $inc: { commentsCount: 1 } });
  await reply.populate("user", userFields);
  await createNotificationSafe({ recipient: parent.user, sender: req.user._id, type: "reply", recipe: parent.recipe, comment: reply._id, message: `${req.user.name} replied to your comment` });
  res.status(201).json({ success: true, message: "Reply added", data: { reply } });
});

export const getComments = asyncHandler(async (req, res) => {
  await publishedRecipe(req.params.recipeId);
  const { page, limit } = pagination(req.query);
  const filter = { recipe: req.params.recipeId, parentComment: null };
  const [comments, total] = await Promise.all([
    Comment.find(filter).populate("user", userFields).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Comment.countDocuments(filter),
  ]);
  const replies = comments.length ? await Comment.find({ parentComment: { $in: comments.map(item => item._id) } }).populate("user", userFields).sort({ createdAt: 1 }) : [];
  const grouped = new Map(); replies.forEach(reply => { const key = String(reply.parentComment); grouped.set(key, [...(grouped.get(key) || []), present(reply)]); });
  const result = comments.map(comment => ({ ...present(comment), replies: grouped.get(String(comment._id)) || [] }));
  res.json({ success: true, message: "Comments retrieved", data: { comments: result, pagination: paginationData(page, limit, total) } });
});

export const updateComment = asyncHandler(async (req, res) => {
  const comment = await Comment.findById(req.params.commentId);
  if (!comment) throw new ApiError(404, "Comment not found");
  if (String(comment.user) !== String(req.user._id)) throw new ApiError(403, "You may only edit your own comments");
  if (comment.isDeleted) throw new ApiError(400, "A deleted comment cannot be edited");
  comment.text = req.body.text; comment.editedAt = new Date(); await comment.save(); await comment.populate("user", userFields);
  res.json({ success: true, message: "Comment updated", data: { comment } });
});

export const deleteComment = asyncHandler(async (req, res) => {
  const comment = await Comment.findById(req.params.commentId);
  if (!comment) throw new ApiError(404, "Comment not found");
  if (String(comment.user) !== String(req.user._id) && req.user.role !== "admin") throw new ApiError(403, "You may only delete your own comments");
  if (comment.isDeleted) return res.json({ success: true, message: "Comment was already deleted", data: {} });
  const hasReplies = Boolean(await Comment.exists({ parentComment: comment._id }));
  if (hasReplies) { comment.isDeleted = true; comment.deletedAt = new Date(); comment.text = "Comment deleted"; await comment.save(); }
  else await comment.deleteOne();
  await Recipe.updateOne({ _id: comment.recipe }, [{ $set: { commentsCount: { $max: [0, { $subtract: ["$commentsCount", 1] }] } } }]);
  res.json({ success: true, message: hasReplies ? "Comment removed; replies were preserved" : "Comment deleted", data: { softDeleted: hasReplies } });
});

import mongoose from "mongoose";
const commentSchema = new mongoose.Schema({
  recipe: { type: mongoose.Schema.Types.ObjectId, ref: "Recipe", required: true, index: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  text: { type: String, required: true, trim: true, minlength: 1, maxlength: 1000 },
  parentComment: { type: mongoose.Schema.Types.ObjectId, ref: "Comment", default: null, index: true },
  editedAt: { type: Date, default: null }, isDeleted: { type: Boolean, default: false }, deletedAt: { type: Date, default: null },
}, { timestamps: true });
commentSchema.index({ recipe: 1, parentComment: 1, createdAt: -1 });
export default mongoose.model("Comment", commentSchema);

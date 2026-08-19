import mongoose from "mongoose";
const ratingSchema = new mongoose.Schema({
  recipe: { type: mongoose.Schema.Types.ObjectId, ref: "Recipe", required: true, index: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  value: { type: Number, required: true, min: 1, max: 5 },
  review: { type: String, trim: true, maxlength: 1500, default: "" },
}, { timestamps: true });
ratingSchema.index({ recipe: 1, user: 1 }, { unique: true });
export default mongoose.model("Rating", ratingSchema);

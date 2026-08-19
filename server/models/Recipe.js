import mongoose from "mongoose";

const imageSchema = new mongoose.Schema({ url: { type: String, trim: true }, publicId: { type: String, trim: true } }, { _id: false });
const ingredientSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, lowercase: true },
  quantity: { type: Number, min: 0 },
  unit: { type: String, trim: true, default: "" },
  notes: { type: String, trim: true, default: "" },
}, { _id: false });
const instructionSchema = new mongoose.Schema({
  stepNumber: Number,
  description: { type: String, required: true, trim: true },
  image: { type: imageSchema, default: undefined },
}, { _id: false });
const nutritionSchema = new mongoose.Schema({
  calories: { type: Number, min: 0 }, protein: { type: Number, min: 0 },
  carbohydrates: { type: Number, min: 0 }, fat: { type: Number, min: 0 }, fiber: { type: Number, min: 0 },
}, { _id: false });

const recipeSchema = new mongoose.Schema({
  author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  title: { type: String, required: true, trim: true, minlength: 3, maxlength: 120 },
  slug: { type: String, required: true, unique: true, lowercase: true },
  description: { type: String, required: true, trim: true, minlength: 20, maxlength: 3000 },
  coverImage: { type: imageSchema, default: undefined },
  additionalImages: { type: [imageSchema], default: [], validate: [items => items.length <= 4, "Maximum 4 additional images are allowed"] },
  ingredients: { type: [ingredientSchema], default: [] },
  instructions: { type: [instructionSchema], default: [] },
  tags: { type: [String], default: [], validate: [items => items.length <= 10, "Maximum 10 tags are allowed"] },
  category: { type: String, trim: true, default: "" },
  cuisine: { type: String, trim: true, default: "" },
  difficulty: { type: String, enum: ["Easy", "Medium", "Hard"], default: "Easy" },
  preparationTime: { type: Number, min: 0, default: 0 }, cookingTime: { type: Number, min: 0, default: 0 },
  totalTime: { type: Number, min: 0, default: 0 }, servings: { type: Number, min: 1, default: 1 },
  nutritionalInfo: { type: nutritionSchema, default: () => ({}) },
  averageRating: { type: Number, default: 0, min: 0, max: 5 }, ratingCount: { type: Number, default: 0, min: 0 },
  commentsCount: { type: Number, default: 0, min: 0 }, savesCount: { type: Number, default: 0, min: 0 },
  status: { type: String, enum: ["draft", "published"], default: "draft" },
  isPremium: { type: Boolean, default: false }, publishedAt: { type: Date },
}, { timestamps: true });

recipeSchema.index({ status: 1, createdAt: -1 });
recipeSchema.index({ tags: 1 });
recipeSchema.index({ category: 1 });
recipeSchema.index({ cuisine: 1 });
recipeSchema.index({ "ingredients.name": 1 });
recipeSchema.index({ title: "text", description: "text" }, { name: "recipe_search_text" });
recipeSchema.index({ difficulty: 1 });
recipeSchema.index({ totalTime: 1 });
recipeSchema.index({ averageRating: -1, ratingCount: -1 });

recipeSchema.pre("validate", function normalizeRecipe() {
  this.totalTime = Number(this.preparationTime || 0) + Number(this.cookingTime || 0);
  this.tags = [...new Set((this.tags || []).map(tag => String(tag).trim().toLowerCase()).filter(Boolean))];
  this.instructions = (this.instructions || []).map((step, index) => ({
    stepNumber: index + 1, description: step.description, ...(step.image?.url ? { image: step.image } : {}),
  }));
  if (this.status === "published" && !this.publishedAt) this.publishedAt = new Date();
});

export default mongoose.model("Recipe", recipeSchema);

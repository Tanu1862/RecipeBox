import { useEffect, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { FiPlus } from "react-icons/fi";
import { useDispatch, useSelector } from "react-redux";
import { setUploadProgress } from "../../features/recipes/recipeSlice";
import { cleanupUploadedImages, uploadMultipleImages, uploadSingleImage } from "../../services/uploadService";
import { emptyRecipe, recipeToForm, toRecipePayload } from "../../utils/recipeFormData";
import ImageDropzone from "./ImageDropzone";
import IngredientField from "./IngredientField";
import InstructionField from "./InstructionField";
import { toast } from "react-toastify";

const categories = ["Breakfast", "Lunch", "Dinner", "Dessert", "Snack", "Beverage"];
export default function RecipeForm({ recipe, onSubmit, submitLabel = "Save changes" }) {
  const dispatch = useDispatch(); const { isSubmitting, uploadProgress, error } = useSelector(state => state.recipes);
  const [coverFiles, setCoverFiles] = useState([]); const [additionalFiles, setAdditionalFiles] = useState([]);
  const [coverImage, setCoverImage] = useState(recipe?.coverImage || null); const [additionalImages, setAdditionalImages] = useState(recipe?.additionalImages || []);
  const { register, control, handleSubmit, reset, formState: { errors } } = useForm({ defaultValues: recipe ? recipeToForm(recipe) : emptyRecipe });
  const ingredients = useFieldArray({ control, name: "ingredients" }); const instructions = useFieldArray({ control, name: "instructions" });
  useEffect(() => { if (recipe) { reset(recipeToForm(recipe)); setCoverImage(recipe.coverImage || null); setAdditionalImages(recipe.additionalImages || []); } }, [recipe, reset]);

  const submit = status => handleSubmit(async values => {
    if (status === "published" && !coverImage && !coverFiles.length) return window.alert("A cover image is required to publish.");
    const newlyUploaded = [];
    try {
      dispatch(setUploadProgress(0)); let uploadedCover = coverImage; let uploadedAdditional = [];
      if (coverFiles[0]) { uploadedCover = await uploadSingleImage(coverFiles[0], progress => dispatch(setUploadProgress(progress))); newlyUploaded.push(uploadedCover.publicId); }
      if (additionalFiles.length) { uploadedAdditional = await uploadMultipleImages(additionalFiles, progress => dispatch(setUploadProgress(progress))); newlyUploaded.push(...uploadedAdditional.map(image => image.publicId)); }
      await onSubmit(toRecipePayload(values, status, { coverImage: uploadedCover, additionalImages: [...additionalImages, ...uploadedAdditional] }));
    } catch (uploadError) {
      if (newlyUploaded.length) try { await cleanupUploadedImages(newlyUploaded); } catch { /* Preserve the original actionable error. */ }
      const message = typeof uploadError === "string" ? uploadError : uploadError.response?.data?.message || uploadError.message;
      toast.error(message || "Recipe could not be saved");
    }
  });

  return <form className="recipe-form" noValidate><section className="form-section"><div className="form-section-title"><span>01</span><div><h2>Basic information</h2><p>Give your recipe a name and tell its story.</p></div></div><div className="recipe-form-grid"><label className="span-2">Title<input {...register("title", { required: "Title is required", minLength: { value: 3, message: "Use at least 3 characters" }, maxLength: { value: 120, message: "Maximum 120 characters" } })} />{errors.title && <span className="field-error">{errors.title.message}</span>}</label><label className="span-2">Description<textarea rows="6" {...register("description", { required: "Description is required", minLength: { value: 20, message: "Use at least 20 characters" }, maxLength: { value: 3000, message: "Maximum 3000 characters" } })} />{errors.description && <span className="field-error">{errors.description.message}</span>}</label><label>Category<select {...register("category")}><option value="">Choose category</option>{categories.map(item => <option key={item}>{item}</option>)}</select></label><label>Cuisine<input placeholder="e.g. Indian" {...register("cuisine")} /></label><label>Difficulty<select {...register("difficulty")}><option>Easy</option><option>Medium</option><option>Hard</option></select></label><label>Servings<input type="number" min="1" {...register("servings", { valueAsNumber: true, min: { value: 1, message: "At least 1 serving" } })} /></label><label>Preparation time (min)<input type="number" min="0" {...register("preparationTime", { valueAsNumber: true, min: 0 })} /></label><label>Cooking time (min)<input type="number" min="0" {...register("cookingTime", { valueAsNumber: true, min: 0 })} /></label></div></section>
  <section className="form-section"><div className="form-section-title"><span>02</span><div><h2>Recipe photos</h2><p>Add one cover and up to four supporting images.</p></div></div><label className="block-label">Cover image</label><ImageDropzone label="Add cover image" files={coverFiles} onChange={setCoverFiles} existing={coverImage ? [coverImage] : []} onRemoveExisting={() => setCoverImage(null)} /><label className="block-label">Additional images</label><ImageDropzone label="Add supporting images" multiple maxFiles={4} files={additionalFiles} onChange={setAdditionalFiles} existing={additionalImages} onRemoveExisting={index => setAdditionalImages(items => items.filter((_, i) => i !== index))} />{uploadProgress > 0 && uploadProgress < 100 && <div className="upload-progress"><span style={{ width: `${uploadProgress}%` }} /></div>}</section>
  <section className="form-section"><div className="form-section-title"><span>03</span><div><h2>Ingredients</h2><p>List everything needed to make this dish.</p></div></div>{ingredients.fields.map((field, index) => <IngredientField key={field.id} index={index} register={register} error={errors.ingredients?.[index]} remove={() => ingredients.remove(index)} canRemove={ingredients.fields.length > 1} />)}<button type="button" className="add-row" onClick={() => ingredients.append({ name: "", quantity: "", unit: "", notes: "" })}><FiPlus /> Add ingredient</button></section>
  <section className="form-section"><div className="form-section-title"><span>04</span><div><h2>Instructions</h2><p>Guide cooks through the recipe, one step at a time.</p></div></div>{instructions.fields.map((field, index) => <InstructionField key={field.id} index={index} register={register} error={errors.instructions?.[index]} remove={() => instructions.remove(index)} canRemove={instructions.fields.length > 1} />)}<button type="button" className="add-row" onClick={() => instructions.append({ description: "" })}><FiPlus /> Add step</button></section>
  <section className="form-section"><div className="form-section-title"><span>05</span><div><h2>Finishing details</h2><p>Add tags and optional nutrition estimates.</p></div></div><label>Tags (comma separated)<input placeholder="quick, vegetarian, family" {...register("tagsInput")} /></label><div className="nutrition-grid">{["calories", "protein", "carbohydrates", "fat", "fiber"].map(item => <label key={item}>{item[0].toUpperCase() + item.slice(1)}<input type="number" min="0" step="any" {...register(`nutritionalInfo.${item}`, { min: 0 })} /></label>)}</div></section>
  {error && <div className="form-alert">{error}</div>}<div className="form-submit"><button type="button" className="button secondary dark" disabled={isSubmitting} onClick={submit("draft")}>Save as draft</button><button type="button" className="button" disabled={isSubmitting} onClick={submit("published")}>{isSubmitting ? "Saving…" : submitLabel}</button></div></form>;
}

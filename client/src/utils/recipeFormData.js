export const emptyRecipe = {
  title: "", description: "", category: "", cuisine: "", difficulty: "Easy",
  preparationTime: 0, cookingTime: 0, servings: 1, tagsInput: "",
  ingredients: [{ name: "", quantity: "", unit: "", notes: "" }],
  instructions: [{ description: "" }],
  nutritionalInfo: { calories: "", protein: "", carbohydrates: "", fat: "", fiber: "" },
};

export const recipeToForm = recipe => ({
  title: recipe.title || "", description: recipe.description || "", category: recipe.category || "", cuisine: recipe.cuisine || "", difficulty: recipe.difficulty || "Easy",
  preparationTime: recipe.preparationTime ?? 0, cookingTime: recipe.cookingTime ?? 0, servings: recipe.servings ?? 1,
  tagsInput: (recipe.tags || []).join(", "), ingredients: recipe.ingredients?.length ? recipe.ingredients : emptyRecipe.ingredients,
  instructions: recipe.instructions?.length ? recipe.instructions.map(step => ({ description: step.description, image: step.image })) : emptyRecipe.instructions,
  nutritionalInfo: recipe.nutritionalInfo || emptyRecipe.nutritionalInfo,
});

const numberOrUndefined = value => value === "" || value == null ? undefined : Number(value);
export const toRecipePayload = (values, status, images) => ({
  title: values.title.trim(), description: values.description.trim(), category: values.category.trim(), cuisine: values.cuisine.trim(), difficulty: values.difficulty,
  preparationTime: Number(values.preparationTime || 0), cookingTime: Number(values.cookingTime || 0), servings: Number(values.servings || 1), status,
  coverImage: images.coverImage || undefined, additionalImages: images.additionalImages || [],
  tags: [...new Set(values.tagsInput.split(",").map(tag => tag.trim().toLowerCase()).filter(Boolean))].slice(0, 10),
  ingredients: values.ingredients.map(item => ({ name: item.name.trim(), quantity: numberOrUndefined(item.quantity), unit: item.unit?.trim() || "", notes: item.notes?.trim() || "" })).filter(item => item.name),
  instructions: values.instructions.map((item, index) => ({ stepNumber: index + 1, description: item.description.trim(), ...(item.image?.url ? { image: item.image } : {}) })).filter(item => item.description),
  nutritionalInfo: Object.fromEntries(Object.entries(values.nutritionalInfo || {}).map(([key, value]) => [key, numberOrUndefined(value)]).filter(([, value]) => value !== undefined)),
});

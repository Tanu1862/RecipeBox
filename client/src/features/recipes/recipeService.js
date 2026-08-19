import api from "../../api/axiosInstance";

const unwrap = response => response.data.data;
const list = value => [...new Set((Array.isArray(value) ? value : String(value || "").split(",")).map(item => String(item).trim().toLowerCase()).filter(Boolean))].join(",");
const normalizeRecipeParams = params => Object.fromEntries(Object.entries(params || {}).flatMap(([key, value]) => {
  if (["includeIngredients", "excludeIngredients", "tags"].includes(key)) value = list(value);
  else if (typeof value === "string") value = value.trim();
  return value === "" || value == null ? [] : [[key, value]];
}));
export const createRecipeRequest = async payload => unwrap(await api.post("/recipes", payload));
export const getRecipesRequest = async params => unwrap(await api.get("/recipes", { params: normalizeRecipeParams(params) }));
export const getRecipeRequest = async idOrSlug => unwrap(await api.get(`/recipes/${encodeURIComponent(idOrSlug)}`));
export const getMyRecipesRequest = async params => unwrap(await api.get("/recipes/my-recipes", { params }));
export const updateRecipeRequest = async ({ id, payload }) => unwrap(await api.put(`/recipes/${encodeURIComponent(id)}`, payload));
export const deleteRecipeRequest = async id => unwrap(await api.delete(`/recipes/${encodeURIComponent(id)}`));
export const updateRecipeStatusRequest = async ({ id, status }) => unwrap(await api.patch(`/recipes/${encodeURIComponent(id)}/status`, { status }));

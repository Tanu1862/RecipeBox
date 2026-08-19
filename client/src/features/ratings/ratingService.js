import api from "../../api/axiosInstance";const d=r=>r.data.data;
export const getRatingsRequest=async({recipeId,...params})=>d(await api.get(`/recipes/${recipeId}/ratings`,{params}));
export const setRatingRequest=async({recipeId,...payload})=>d(await api.put(`/recipes/${recipeId}/rating`,payload));
export const removeRatingRequest=async recipeId=>d(await api.delete(`/recipes/${recipeId}/rating`));

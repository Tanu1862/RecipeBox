import api from "../../api/axiosInstance";const d=r=>r.data.data;
export const getCommentsRequest=async({recipeId,...params})=>d(await api.get(`/recipes/${recipeId}/comments`,{params}));
export const addCommentRequest=async({recipeId,text})=>d(await api.post(`/recipes/${recipeId}/comments`,{text}));
export const addReplyRequest=async({commentId,text})=>d(await api.post(`/comments/${commentId}/replies`,{text}));
export const updateCommentRequest=async({commentId,text})=>d(await api.put(`/comments/${commentId}`,{text}));
export const deleteCommentRequest=async commentId=>d(await api.delete(`/comments/${commentId}`));

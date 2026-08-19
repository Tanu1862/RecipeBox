import api from "../../api/axiosInstance";
const data = response => response.data.data;
export const getPublicProfileRequest = async username => data(await api.get(`/users/${encodeURIComponent(username)}`));
export const getPublicRecipesRequest = async ({ username, ...params }) => data(await api.get(`/users/${encodeURIComponent(username)}/recipes`, { params }));
export const getFollowersRequest = async ({ userId, ...params }) => data(await api.get(`/users/${encodeURIComponent(userId)}/followers`, { params }));
export const getFollowingRequest = async ({ userId, ...params }) => data(await api.get(`/users/${encodeURIComponent(userId)}/following`, { params }));
export const followRequest = async userId => data(await api.post(`/follows/${encodeURIComponent(userId)}`));
export const unfollowRequest = async userId => data(await api.delete(`/follows/${encodeURIComponent(userId)}`));
export const followStatusRequest = async userId => data(await api.get(`/follows/${encodeURIComponent(userId)}/status`));

import api from "../../api/axiosInstance";

const data = (response) => response.data.data;

export const registerUser = async (credentials) => data(await api.post("/auth/register", credentials));
export const loginUser = async (credentials) => data(await api.post("/auth/login", credentials));
export const fetchCurrentUser = async () => data(await api.get("/auth/me"));
export const logoutUser = async () => data(await api.post("/auth/logout"));
export const updateUserProfile = async (profile) => data(await api.put("/users/profile", profile));
export const updatePassword = async (passwords) => data(await api.put("/users/change-password", passwords));

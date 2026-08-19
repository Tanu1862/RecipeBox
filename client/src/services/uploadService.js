import api from "../api/axiosInstance";

export const uploadSingleImage = async (file, onProgress) => {
  const formData = new FormData(); formData.append("image", file);
  const response = await api.post("/uploads/single", formData, { headers: { "Content-Type": undefined }, onUploadProgress: event => onProgress?.(event.total ? Math.round(event.loaded * 100 / event.total) : 0) });
  return response.data.data.image;
};

export const uploadMultipleImages = async (files, onProgress) => {
  const formData = new FormData(); files.forEach(file => formData.append("images", file));
  const response = await api.post("/uploads/multiple", formData, { headers: { "Content-Type": undefined }, onUploadProgress: event => onProgress?.(event.total ? Math.round(event.loaded * 100 / event.total) : 0) });
  return response.data.data.images;
};

export const cleanupUploadedImages = async publicIds => {
  if (!publicIds.length) return [];
  const response = await api.delete("/uploads/cleanup", { data: { publicIds } });
  return response.data.data.imageCleanup;
};

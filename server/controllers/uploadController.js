import ApiError from "../utils/ApiError.js";
import asyncHandler from "../middleware/asyncHandler.js";
import { deleteMultipleCloudinaryImages, uploadImageBuffer } from "../services/cloudinaryService.js";

export const uploadSingleImage = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, "Please provide an image using the 'image' field");
  const image = await uploadImageBuffer(req.file.buffer, req.user._id);
  res.status(201).json({ success: true, message: "Image uploaded successfully", data: { image } });
});

export const uploadMultipleImages = asyncHandler(async (req, res) => {
  if (!req.files?.length) throw new ApiError(400, "Please provide images using the 'images' field");
  const uploaded = [];
  try {
    for (const file of req.files) uploaded.push(await uploadImageBuffer(file.buffer, req.user._id));
  } catch (error) {
    await deleteMultipleCloudinaryImages(uploaded.map(image => image.publicId));
    throw new ApiError(502, `Image upload failed: ${error.message}`);
  }
  res.status(201).json({ success: true, message: "Images uploaded successfully", data: { images: uploaded } });
});

export const cleanupUploadedImages = asyncHandler(async (req, res) => {
  const prefix = `recipebox/users/${req.user._id}/recipes/`;
  const publicIds = Array.isArray(req.body.publicIds) ? [...new Set(req.body.publicIds.filter(id => typeof id === "string" && id.startsWith(prefix)))] : [];
  if (!publicIds.length) throw new ApiError(400, "No valid uploaded image IDs were provided");
  const cleanup = await deleteMultipleCloudinaryImages(publicIds);
  res.json({ success: true, message: "Uploaded image cleanup completed", data: { imageCleanup: cleanup } });
});

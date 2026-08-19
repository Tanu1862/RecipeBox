import { Readable } from "node:stream";
import cloudinary, { configureCloudinary } from "../config/cloudinary.js";

export const uploadImageBuffer = (buffer, userId) => {
  configureCloudinary();
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: `recipebox/users/${userId}/recipes`,
        resource_type: "image",
        transformation: [{ width: 1600, height: 1600, crop: "limit", quality: "auto", fetch_format: "auto" }],
      },
      (error, result) => {
        if (error) return reject(error);
        resolve({ url: result.secure_url, publicId: result.public_id });
      },
    );
    Readable.from(buffer).pipe(stream);
  });
};

export const deleteCloudinaryImage = async (publicId) => {
  if (!publicId) return { publicId, deleted: false, skipped: true };
  configureCloudinary();
  const result = await cloudinary.uploader.destroy(publicId, { resource_type: "image", invalidate: true });
  return { publicId, deleted: result.result === "ok" || result.result === "not found", result: result.result };
};

export const deleteMultipleCloudinaryImages = async (publicIds = []) => {
  const ids = [...new Set(publicIds.filter(Boolean))];
  const settled = await Promise.allSettled(ids.map(deleteCloudinaryImage));
  return settled.map((result, index) => result.status === "fulfilled"
    ? result.value
    : { publicId: ids[index], deleted: false, error: result.reason?.message || "Image deletion failed" });
};

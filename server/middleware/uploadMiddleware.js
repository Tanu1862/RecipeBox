import multer from "multer";
import ApiError from "../utils/ApiError.js";

const acceptedTypes = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp"]);
const uploader = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    if (!acceptedTypes.has(file.mimetype)) return callback(new ApiError(400, "Only JPEG, PNG, and WebP images are allowed"));
    callback(null, true);
  },
});

const handle = (middleware) => (req, res, next) => middleware(req, res, (error) => {
  if (error instanceof multer.MulterError) {
    if (error.code === "LIMIT_FILE_SIZE") return next(new ApiError(400, "Each image must be 5 MB or smaller"));
    if (error.code === "LIMIT_UNEXPECTED_FILE") return next(new ApiError(400, "Too many images or an unexpected upload field was provided"));
    return next(new ApiError(400, error.message));
  }
  next(error);
});

export const uploadSingle = handle(uploader.single("image"));
export const uploadMultiple = handle(uploader.array("images", 5));

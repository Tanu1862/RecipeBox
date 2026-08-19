import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { rateLimit } from "express-rate-limit";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import recipeRoutes from "./routes/recipeRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";
import followRoutes from "./routes/followRoutes.js";
import feedRoutes from "./routes/feedRoutes.js";
import commentRoutes from "./routes/commentRoutes.js";
import ratingRoutes from "./routes/ratingRoutes.js";
import cookbookRoutes from "./routes/cookbookRoutes.js";
import mealPlanRoutes from "./routes/mealPlanRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import mongoose from "mongoose";
import ApiError from "./utils/ApiError.js";
import notFound from "./middleware/notFoundMiddleware.js";
import errorHandler from "./middleware/errorMiddleware.js";

const requiredEnv = ["MONGO_URI", "JWT_SECRET"];
for (const key of requiredEnv) {
  if (!process.env[key]?.trim()) {
    console.error(`Missing required environment variable: ${key}`);
    process.exit(1);
  }
}

await connectDB();
const app = express();
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173").split(",").map(value => value.trim()).filter(Boolean);

app.use(helmet());
app.use(cors({ origin(origin, callback) { if (!origin || allowedOrigins.includes(origin)) return callback(null, true); callback(new ApiError(403, "Origin is not allowed by RecipeBox CORS policy")); }, credentials: true }));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
if (process.env.NODE_ENV === "development") app.use(morgan("dev"));

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { success: false, message: "Too many authentication attempts. Please try again later.", errors: [] },
});

const mutationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skip: (req) => ["GET", "HEAD", "OPTIONS"].includes(req.method),
  message: { success: false, message: "Too many changes were requested. Please try again later.", errors: [] },
});

app.get("/", (_req, res) => res.json({ success: true, message: "RecipeBox API is running" }));
app.get("/api/health", (_req, res) => res.json({ success: true, message: "RecipeBox API is healthy", data: { status: "ok", environment: process.env.NODE_ENV || "development", database: mongoose.connection.readyState === 1 ? "connected" : "disconnected", timestamp: new Date().toISOString() } }));
app.use("/api", mutationLimiter);
app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/recipes", recipeRoutes);
app.use("/api/uploads", uploadRoutes);
app.use("/api/follows", followRoutes);
app.use("/api/feed", feedRoutes);
app.use("/api", commentRoutes);
app.use("/api", ratingRoutes);
app.use("/api", cookbookRoutes);
app.use("/api/meal-plans", mealPlanRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/admin", adminRoutes);
app.use(notFound);
app.use(errorHandler);

const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`RecipeBox API listening on port ${port}`));

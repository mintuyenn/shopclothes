import { env } from "./config/env.js";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import { v2 as cloudinary } from "cloudinary";
import multer from "multer";
import path from "path";
import passport from "passport";

import authRoutes from "./routes/authRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import discountRoutes from "./routes/discountRoutes.js";
import cartRoutes from "./routes/cartRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";
import wishlishRoutes from "./routes/wishlistRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";
import "./config/passport.js";
import { getRedisStatus } from "./config/redis.js";

const storage = multer.memoryStorage();
export const upload = multer({ storage });

export const createApp = () => {
  const app = express();
  app.use(passport.initialize());

  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });

  app.use(express.json());
  app.set("trust proxy", 1);

  const allowedOrigins = [
    "http://localhost:5173",
    "https://shopclothes-delta.vercel.app",
    env.frontendUrl,
  ].filter(Boolean);

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
          callback(null, true);
        } else {
          console.log("CORS blocked:", origin);
          callback(new Error("Not allowed by CORS"));
        }
      },
      methods: ["GET", "POST", "PUT", "DELETE"],
      credentials: true,
    }),
  );

  app.get("/api/health", (_req, res) => {
    const mongo = mongoose.connection.readyState === 1 ? "up" : "down";
    const redis = getRedisStatus();

    res.json({
      status: mongo === "up" ? "ok" : "degraded",
      mongo,
      redis,
      uptime: process.uptime(),
    });
  });

  app.use("/api/auth", authRoutes);
  app.use("/api/categories", categoryRoutes);
  app.use("/api/products", productRoutes);
  app.use("/api/discounts", discountRoutes);
  app.use("/api/cart", cartRoutes);
  app.use("/api/orders", orderRoutes);
  app.use("/api/reviews", reviewRoutes);
  app.use("/api/admin", adminRoutes);
  app.use("/api/wishlist", wishlishRoutes);
  app.use("/api/upload", uploadRoutes);
  app.use("/api/ai", aiRoutes);

  const publicDir = path.resolve();
  app.use("/uploads", express.static(path.join(publicDir, "/uploads")));
  app.use("/images", express.static(path.join(publicDir, "/images")));

  return app;
};

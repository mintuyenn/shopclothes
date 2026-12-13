import mongoose from "mongoose";
import { env } from "./env.js";

export const connectDB = async () => {
  try {
    await mongoose.connect(env.mongoUri, {
      autoIndex: env.nodeEnv !== "production",
    });
    console.log("MongoDB connection is ready.");
  } catch {
    throw new Error(
      "Unable to connect to MongoDB. Check MONGODB_CONNECTIONSTRING.",
    );
  }
};

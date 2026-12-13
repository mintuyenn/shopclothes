import { env } from "./config/env.js";
import { closeRedis, connectRedis } from "./config/redis.js";
import { connectDB } from "./config/db.js";
import { createApp, upload } from "./app.js";
import mongoose from "mongoose";

export { upload };

const startServer = async () => {
  try {
    await connectDB();
    await connectRedis();

    const server = createApp().listen(env.port, "0.0.0.0", () => {
      console.log(`Server listening on port ${env.port}.`);
    });

    const shutdown = () => {
      server.close(async () => {
        await closeRedis();
        await mongoose.disconnect();
      });
    };

    process.once("SIGINT", shutdown);
    process.once("SIGTERM", shutdown);
  } catch (error) {
    console.error(`Server failed to start: ${error.message}`);
    await closeRedis();
    process.exitCode = 1;
  }
};

startServer();

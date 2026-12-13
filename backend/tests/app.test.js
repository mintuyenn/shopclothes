import { afterAll, beforeAll, describe, expect, it } from "@jest/globals";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import request from "supertest";

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-only-secret-that-is-long-enough";
process.env.REDIS_URL = "redis://127.0.0.1:1";
process.env.GOOGLE_CLIENT_ID = "";
process.env.GOOGLE_CLIENT_SECRET = "";
process.env.BACKEND_URL = "http://localhost:5000";

const mongoServer = await MongoMemoryServer.create();
process.env.MONGODB_CONNECTIONSTRING = mongoServer.getUri();

const { createApp } = await import("../src/app.js");
const { closeRedis } = await import("../src/config/redis.js");
const app = createApp();

beforeAll(async () => {
  await mongoose.connect(process.env.MONGODB_CONNECTIONSTRING);
});

afterAll(async () => {
  await closeRedis();
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe("application smoke tests", () => {
  it("reports MongoDB and optional Redis health", async () => {
    const response = await request(app).get("/api/health").expect(200);

    expect(response.body).toEqual(
      expect.objectContaining({
        status: "ok",
        mongo: "up",
        redis: "down",
      }),
    );
    expect(response.body.uptime).toEqual(expect.any(Number));
  });

  it("serves the existing categories endpoint", async () => {
    const response = await request(app).get("/api/categories").expect(200);

    expect(response.body).toEqual([]);
  });

  it("reports disabled Google OAuth instead of stopping the app", async () => {
    const response = await request(app)
      .get("/api/auth/google")
      .expect(503);

    expect(response.body.message).toBe("Google OAuth is not configured");
  });
});

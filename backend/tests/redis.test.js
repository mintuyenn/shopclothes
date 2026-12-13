import { describe, expect, it } from "@jest/globals";

process.env.NODE_ENV = "test";
process.env.MONGODB_CONNECTIONSTRING = "mongodb://127.0.0.1/shop-clothes";
process.env.REDIS_URL = "";

const { getRedis, getRedisStatus } = await import("../src/config/redis.js");

describe("optional Redis client", () => {
  it("stays disabled when REDIS_URL is unset", () => {
    expect(getRedis()).toBeNull();
    expect(getRedisStatus()).toBe("disabled");
  });
});

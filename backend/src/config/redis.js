import Redis from "ioredis";
import { env } from "./env.js";

let client;
let lastLoggedState;

const logState = (state) => {
  if (state === lastLoggedState) return;

  lastLoggedState = state;
  if (state === "ready") {
    console.info("Redis connection is ready.");
  } else {
    console.warn(`Redis connection is unavailable (${state}).`);
  }
};

const createClient = () => {
  if (!env.redisUrl) return null;
  if (client) return client;

  client = new Redis(env.redisUrl, {
    lazyConnect: true,
    maxRetriesPerRequest: 1,
    enableOfflineQueue: false,
    connectTimeout: 2000,
    disconnectTimeout: 1000,
    retryStrategy: (attempt) => (attempt > 5 ? null : Math.min(attempt * 250, 1500)),
  });

  const redis = client;
  redis.on("ready", () => logState("ready"));
  redis.on("error", () => logState(redis.status));
  redis.on("end", () => logState("end"));

  return client;
};

export const connectRedis = async () => {
  const redis = createClient();
  if (!redis || redis.status === "ready") return redis;

  try {
    await redis.connect();
    return redis.status === "ready" ? redis : null;
  } catch {
    return null;
  }
};

export const getRedis = () => {
  const redis = createClient();
  return redis?.status === "ready" ? redis : null;
};

export const getRedisStatus = () => {
  if (!env.redisUrl) return "disabled";
  return getRedis() ? "up" : "down";
};

export const closeRedis = async () => {
  if (!client) return;

  const redis = client;
  client = undefined;
  lastLoggedState = undefined;
  redis.disconnect();
};

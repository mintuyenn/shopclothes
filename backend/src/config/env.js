import dotenv from "dotenv";

dotenv.config({ quiet: true });

const isTest = process.env.NODE_ENV === "test";
const errors = [];
const mongoUri = process.env.MONGODB_CONNECTIONSTRING?.trim();
const jwtSecret = process.env.JWT_SECRET ?? "";
const portValue = process.env.PORT ?? "5000";
const port = Number(portValue);

if (!mongoUri) {
  errors.push("MONGODB_CONNECTIONSTRING is required.");
}

if (!isTest && jwtSecret.length < 32) {
  errors.push("JWT_SECRET must contain at least 32 characters.");
}

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  errors.push("PORT must be an integer between 1 and 65535.");
}

if (errors.length > 0) {
  throw new Error(`Invalid environment configuration:\n- ${errors.join("\n- ")}`);
}

export const env = Object.freeze({
  nodeEnv: process.env.NODE_ENV ?? "development",
  port,
  mongoUri,
  jwtSecret,
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || jwtSecret,
  jwtAccessExpires: process.env.JWT_ACCESS_EXPIRES || "15m",
  jwtRefreshExpires: process.env.JWT_REFRESH_EXPIRES || "7d",
  redisUrl: process.env.REDIS_URL || undefined,
  openAiApiKey: process.env.OPENAI_API_KEY || undefined,
  openAiModel: process.env.OPENAI_MODEL || undefined,
  frontendUrl: process.env.FRONTEND_URL || undefined,
  backendUrl: process.env.BACKEND_URL || undefined,
  googleClientId: process.env.GOOGLE_CLIENT_ID || undefined,
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET || undefined,
});

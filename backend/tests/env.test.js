import { execFileSync } from "node:child_process";
import { describe, expect, it } from "@jest/globals";

describe("environment validation", () => {
  it("fails early when the JWT secret is too short outside tests", () => {
    let output = "";

    try {
      execFileSync(
        process.execPath,
        ["--input-type=module", "-e", "await import('./src/config/env.js')"],
        {
          cwd: process.cwd(),
          env: {
            ...process.env,
            NODE_ENV: "production",
            MONGODB_CONNECTIONSTRING: "mongodb://127.0.0.1/shop-clothes",
            JWT_SECRET: "too-short",
          },
          stdio: ["ignore", "pipe", "pipe"],
        },
      );
    } catch (error) {
      output = error.stderr.toString();
    }

    expect(output).toContain("JWT_SECRET must contain at least 32 characters.");
  });
});

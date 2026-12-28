import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    globalSetup: ["./tests/globalSetup.ts"],
    setupFiles: ["./tests/setup.ts"],
    // The first run downloads a MongoDB binary.
    hookTimeout: 30_000,
    // Tests never read server/.env: createApp() does not load dotenv.
    env: {
      JWT_SECRET: "test-only-secret",
      FRONTEND_URL: "http://localhost:5173",
      EMAIL_USER: "shop@example.com",
      EMAIL_PASS: "test-only",
    },
  },
});

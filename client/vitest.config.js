import { defineConfig, mergeConfig } from "vitest/config";

import viteConfig from "./vite.config.js";

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: "jsdom",
      include: ["tests/**/*.test.{js,jsx}"],
      setupFiles: ["./tests/setup.js"],
      // Never fall back to the deployed API in tests.
      env: { VITE_API_URL: "http://api.test/api" },
    },
  }),
);

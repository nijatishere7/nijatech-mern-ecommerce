import { defineConfig, mergeConfig } from "vitest/config";

import viteConfig from "./vite.config.js";

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      projects: [
        {
          extends: true,
          test: {
            name: "site",
            environment: "jsdom",
            include: ["tests/**/*.test.{js,jsx}"],
            exclude: ["tests/build.test.js"],
            setupFiles: ["./tests/setup.js"],
          },
        },
        // Vite can't build inside jsdom.
        {
          extends: true,
          test: {
            name: "build",
            environment: "node",
            include: ["tests/build.test.js"],
          },
        },
      ],
    },
  }),
);

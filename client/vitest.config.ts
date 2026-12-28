import { defineConfig, mergeConfig } from "vitest/config";

import viteConfig from "./vite.config.ts";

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
            include: ["tests/**/*.test.{js,jsx,ts,tsx}"],
            exclude: ["tests/build.test.ts"],
            setupFiles: ["./tests/setup.ts"],
          },
        },
        // Vite can't build inside jsdom.
        {
          extends: true,
          test: {
            name: "build",
            environment: "node",
            include: ["tests/build.test.ts"],
          },
        },
      ],
    },
  }),
);

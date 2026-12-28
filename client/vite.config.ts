import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

const { VITE_API_URL = "http://localhost:5000" } = loadEnv(
  "development",
  import.meta.dirname,
);

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // The same as the /api route in vercel.json.
  server: { proxy: { "/api": new URL(VITE_API_URL).origin } },
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
});

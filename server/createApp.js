// Packages
import cors from "cors";
import path from "path";
import helmet from "helmet";
import express from "express";
import mongoose from "mongoose";

// Config
import { getFrontendUrl } from "./config/env.js";

// Routes
import adminRoutes from "./routes/admin.route.js";
import authRoutes from "./routes/auth.route.js";
import userRoutes from "./routes/user.route.js";
import orderRoutes from "./routes/order.route.js";
import productRoutes from "./routes/product.route.js";

// Middlewares
import { logRequests } from "./middlewares/log.middleware.js";
import { refuseOtherSites } from "./middlewares/origin.middleware.js";
import { errorHandler, notFound } from "./middlewares/error.middleware.js";

// For Render and uptime monitors.
const checkHealth = (req, res) => {
  const isConnected =
    mongoose.connection.readyState === mongoose.ConnectionStates.connected;

  res
    .status(isConnected ? 200 : 503)
    .set("Cache-Control", "no-store")
    .json({ status: isConnected ? "ok" : "database is not connected" });
};

// Builds the Express app without opening a port or a database connection,
// so tests can use it. Reads env vars when called, not when imported.
export const createApp = () => {
  const app = express();

  const __dirname = path.resolve();

  app.use(helmet());
  // Before the log, because it is called every few seconds.
  app.get("/api/health", checkHealth);
  app.use(logRequests);
  app.use(
    cors({
      origin: getFrontendUrl(),
      credentials: true,
    }),
  );
  app.use(refuseOtherSites);
  app.use(express.json());
  app.use("/api/admin", adminRoutes);
  app.use("/api/auth", authRoutes);
  app.use("/api/users", userRoutes);
  app.use("/api/orders", orderRoutes);
  app.use("/api/products", productRoutes);
  app.use("/api", notFound);
  app.use("/uploads", express.static(path.join(__dirname, "/uploads")));

  app.use(errorHandler);

  return app;
};

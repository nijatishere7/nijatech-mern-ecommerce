// Loads .env before the imports below read it, so it must stay first.
import "dotenv/config";

// Packages
import mongoose from "mongoose";

// Config
import { connectDb } from "./config/db.ts";
import { checkEnv } from "./config/env.ts";

// App
import { createApp } from "./createApp.ts";

checkEnv();

const app = createApp();

const PORT = Number(process.env.PORT || 5000);

await connectDb();

const server = app.listen(PORT, "0.0.0.0", (error) => {
  if (error) {
    console.error("Server failed to start", error);
    process.exit(1);
  }
  console.log(`Server running on port ${PORT}`);
});

// Render sends SIGTERM when it replaces the server, for example on a deploy.
// Open requests, such as an order, may finish first.
const stopServer = (signal: NodeJS.Signals) => {
  console.log(`${signal}: finishing open requests`);
  setTimeout(() => process.exit(1), 10_000).unref();

  server.close(async () => {
    await mongoose.disconnect();
    process.exit(0);
  });
};

process.once("SIGTERM", stopServer);
process.once("SIGINT", stopServer);

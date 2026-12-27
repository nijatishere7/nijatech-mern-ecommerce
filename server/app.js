// Loads .env before the imports below read it, so it must stay first.
import "dotenv/config";

// Config
import { connectDb } from "./config/db.js";
import { checkEnv } from "./config/env.js";

// App
import { createApp } from "./createApp.js";

checkEnv();

const app = createApp();

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDb();

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});
  } catch (error) {
    console.error("Server failed to start", error);
  }
};

startServer();

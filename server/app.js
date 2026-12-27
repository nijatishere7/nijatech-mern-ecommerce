// Packages
import dotenv from "dotenv";

// Config
import { connectDb } from "./config/db.js";

// App
import { createApp } from "./createApp.js";

dotenv.config();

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

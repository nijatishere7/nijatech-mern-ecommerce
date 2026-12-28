// Packages
import express from "express";

// Controllers
import {
  getNotifications,
  getStats,
} from "../controllers/admin.controller.js";

// Middlewares
import { protect, isAdmin } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.use(protect, isAdmin);
router.get("/stats", getStats);
router.get("/notifications", getNotifications);

export default router;

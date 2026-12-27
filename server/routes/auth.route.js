// Packages
import express from "express";

// Configs
import uploadCloud from "../config/cloudinary.js";

// Controllers
import {
  loginUser,
  logoutUser,
  registerUser,
  updateAvatar,
  resetPassword,
  getUserProfile,
  forgotPassword,
  deleteUserAccount,
  updateUserProfile,
} from "../controllers/auth.controller.js";

// Middlewares
import { protect } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
  loginIpLimiter,
  profileLimiter,
  registerLimiter,
  resetEmailLimiter,
  loginAccountLimiter,
  resetPasswordLimiter,
  forgotPasswordLimiter,
} from "../middlewares/rateLimit.middleware.js";

// Schemas
import {
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  updateProfileSchema,
  forgotPasswordSchema,
} from "../schemas/auth.schema.js";

const router = express.Router();

router.post(
  "/login",
  loginIpLimiter,
  validate(loginSchema),
  loginAccountLimiter,
  loginUser,
);
router.post(
  "/register",
  registerLimiter,
  validate(registerSchema),
  registerUser,
);
router.post("/logout", logoutUser);
router.get("/profile", protect, getUserProfile);
router.post(
  "/forgot-password",
  forgotPasswordLimiter,
  validate(forgotPasswordSchema),
  resetEmailLimiter,
  forgotPassword,
);
router.post(
  "/reset-password/:token",
  resetPasswordLimiter,
  validate(resetPasswordSchema),
  resetPassword,
);
router.delete("/profile", protect, deleteUserAccount);
router.put(
  "/profile",
  protect,
  profileLimiter,
  uploadCloud.single("avatar"),
  validate(updateProfileSchema),
  updateUserProfile,
);
router.put(
  "/profile/avatar",
  protect,
  profileLimiter,
  uploadCloud.single("image"),
  updateAvatar,
);

export default router;

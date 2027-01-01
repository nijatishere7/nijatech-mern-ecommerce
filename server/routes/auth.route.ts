// Packages
import express from "express";

// Configs
import upload from "../config/cloudinary.ts";

// Controllers
import {
  loginUser,
  logoutUser,
  registerUser,
  removeAvatar,
  updateAvatar,
  resetPassword,
  getUserProfile,
  forgotPassword,
  deleteUserAccount,
  updateUserProfile,
} from "../controllers/auth.controller.ts";

// Middlewares
import { protect } from "../middlewares/auth.middleware.ts";
import { validate } from "../middlewares/validate.middleware.ts";
import {
  loginIpLimiter,
  profileLimiter,
  registerLimiter,
  resetEmailLimiter,
  loginAccountLimiter,
  resetPasswordLimiter,
  forgotPasswordLimiter,
} from "../middlewares/rateLimit.middleware.ts";

// Schemas
import {
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  updateProfileSchema,
  forgotPasswordSchema,
} from "../schemas/auth.schema.ts";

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
  upload.single("avatar"),
  validate(updateProfileSchema),
  updateUserProfile,
);
router.put(
  "/profile/avatar",
  protect,
  profileLimiter,
  upload.single("image"),
  updateAvatar,
);
router.delete("/profile/avatar", protect, profileLimiter, removeAvatar);

export default router;

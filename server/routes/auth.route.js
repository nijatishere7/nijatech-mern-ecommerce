// Packages
import express from "express";

// Configs
import uploadCloud from "../config/cloudinary.js";

// Controllers
import {
  loginUser,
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

// Schemas
import {
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  updateProfileSchema,
  forgotPasswordSchema,
} from "../schemas/auth.schema.js";

const router = express.Router();

router.post("/login", validate(loginSchema), loginUser);
router.post("/register", validate(registerSchema), registerUser);
router.get("/profile", protect, getUserProfile);
router.post("/forgot-password", validate(forgotPasswordSchema), forgotPassword);
router.post(
  "/reset-password/:token",
  validate(resetPasswordSchema),
  resetPassword,
);
router.delete("/profile", protect, deleteUserAccount);
router.put(
  "/profile",
  protect,
  uploadCloud.single("avatar"),
  validate(updateProfileSchema),
  updateUserProfile,
);
router.put("/profile/avatar", protect, uploadCloud.single("image"), updateAvatar);

export default router;

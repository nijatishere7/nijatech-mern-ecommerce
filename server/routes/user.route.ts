// Packages
import express from "express";

// Controllers
import {
  deleteUser,
  searchUsers,
  updateUserRole,
} from "../controllers/user.controller.ts";

// Middlewares
import { protect, isAdmin } from "../middlewares/auth.middleware.ts";
import { validate } from "../middlewares/validate.middleware.ts";

// Schemas
import { updateRoleSchema } from "../schemas/user.schema.ts";

const router = express.Router();

router.get("/search", protect, isAdmin, searchUsers);

router
  .route("/:id")
  .delete(protect, isAdmin, deleteUser)
  .put(protect, isAdmin, validate(updateRoleSchema), updateUserRole);

export default router;

// Packages
import express from "express";

// Controllers
import {
  getUsers,
  deleteUser,
  searchUsers,
  updateUserRole,
} from "../controllers/user.controller.js";

// Middlewares
import { protect, isAdmin } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";

// Schemas
import { updateRoleSchema } from "../schemas/user.schema.js";

const router = express.Router();

router.route("/").get(protect, isAdmin, getUsers);
router.get("/search", protect, isAdmin, searchUsers);

router
  .route("/:id")
  .delete(protect, isAdmin, deleteUser)
  .put(protect, isAdmin, validate(updateRoleSchema), updateUserRole);

export default router;

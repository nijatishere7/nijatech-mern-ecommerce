// Packages
import express from "express";

// Controllers
import {
  createOrder,
  getMyOrders,
  deleteOrder,
  getAllOrders,
  searchOrders,
  updateOrderStatus,
} from "../controllers/order.controller.js";

// Middlewares
import { protect, isAdmin } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";

// Schemas
import {
  createOrderSchema,
  updateOrderStatusSchema,
} from "../schemas/order.schema.js";

const router = express.Router();

router
  .route("/")
  .post(protect, validate(createOrderSchema), createOrder)
  .get(protect, isAdmin, getAllOrders);

router.get("/myorders", protect, getMyOrders);
router.get("/search", protect, isAdmin, searchOrders);

router
  .route("/:id")
  .delete(protect, deleteOrder)
  .put(protect, isAdmin, validate(updateOrderStatusSchema), updateOrderStatus);

export default router;

// Packages
import express from "express";

// Controllers
import {
  createOrder,
  getMyOrders,
  deleteOrder,
  searchOrders,
  updateOrderStatus,
} from "../controllers/order.controller.ts";

// Middlewares
import { protect, isAdmin } from "../middlewares/auth.middleware.ts";
import { validate } from "../middlewares/validate.middleware.ts";

// Schemas
import {
  createOrderSchema,
  updateOrderStatusSchema,
} from "../schemas/order.schema.ts";

const router = express.Router();

router.post("/", protect, validate(createOrderSchema), createOrder);
router.get("/myorders", protect, getMyOrders);
router.get("/search", protect, isAdmin, searchOrders);

router
  .route("/:id")
  .delete(protect, deleteOrder)
  .put(protect, isAdmin, validate(updateOrderStatusSchema), updateOrderStatus);

export default router;

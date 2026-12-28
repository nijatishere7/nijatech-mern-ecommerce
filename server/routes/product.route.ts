// product.route.ts
import express from "express";

// Middlewares
import { protect, isAdmin } from "../middlewares/auth.middleware.ts";

// Controller
import {
  getBrands,
  getProducts,
  createProduct,
  deleteProduct,
  updateProduct,
  searchProducts,
  getProductById,
  getCategoryCounts,
} from "../controllers/product.controller.ts";

const router = express.Router();

router.get("/category-counts", getCategoryCounts);
router.get("/brands", getBrands);
router.get("/search", searchProducts);

router.route("/").get(getProducts).post(protect, isAdmin, createProduct);

router
  .route("/:id")
  .get(getProductById)
  .put(protect, isAdmin, updateProduct)
  .delete(protect, isAdmin, deleteProduct);

export default router;

// product.route.js
import express from "express";

// Middlewares
import { protect, isAdmin } from "../middlewares/auth.middleware.js";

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
} from "../controllers/product.controller.js";

const router = express.Router();

router.get("/category-counts", getCategoryCounts);
router.get("/brands", getBrands);
router.get("/search", searchProducts);

router.route("/").get(getProducts).post(protect, isAdmin, createProduct);

router.get("/", getProducts);

router
  .route("/:id")
  .get(getProductById)
  .put(protect, isAdmin, updateProduct)
  .delete(protect, isAdmin, deleteProduct);

export default router;

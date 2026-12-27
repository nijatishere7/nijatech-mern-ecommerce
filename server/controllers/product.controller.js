// Packages
import mongoose from "mongoose";

// Models
import Product from "../models/product.model.js";

const PRODUCT_FIELDS = [
  "title",
  "price",
  "discountedPrice",
  "discountPercentage",
  "stock",
  "description",
  "rating",
  "images",
  "brand",
  "category",
  "ram",
  "processor",
  "screen",
  "memory",
  "vram",
  "weight",
];

// Anything else in the request, including database operators, is ignored.
const pickProductFields = (body = {}) =>
  Object.fromEntries(
    PRODUCT_FIELDS.filter((field) => body[field] !== undefined).map((field) => [
      field,
      body[field],
    ]),
  );

export const getProductById = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ message: "ID formatı yanlışdır" });
  }

  const product = await Product.findById(id);

  if (!product) {
    return res.status(404).json({ message: "Məhsul tapılmadı" });
  }

  res.status(200).json(product);
};

export const getProducts = async (req, res) => {
  const products = await Product.find();

  res.json(products);
};

export const createProduct = async (req, res) => {
  const fields = pickProductFields(req.body);

  const product = new Product({ ...fields, rating: fields.rating || 0 });

  const createdProduct = await product.save();
  res.status(201).json(createdProduct);
};

export const deleteProduct = async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: "ID formatı yanlışdır" });
  }
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) return res.status(404).json({ message: "Məhsul tapılmadı" });
  res.json({ message: "Məhsul uğurla silindi", product });
};

export const updateProduct = async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: "ID formatı yanlışdır" });
  }
  const product = await Product.findByIdAndUpdate(
    req.params.id,
    pickProductFields(req.body),
    { returnDocument: "after", runValidators: true },
  );
  if (!product) return res.status(404).json({ message: "Məhsul tapılmadı" });
  res.json(product);
};

export const getCategoryCounts = async (req, res) => {
  const counts = await Product.aggregate([
    {
      $group: {
        _id: "$category",
        count: { $sum: 1 },
      },
    },
  ]);

  const formatted = {};
  counts.forEach((item) => {
    const key = item._id || "Digər";
    formatted[key] = item.count;
  });

  res.json(formatted);
};

// Packages
import type { RequestHandler } from "express";
import mongoose, { type QueryFilter } from "mongoose";

// Configs
import {
  containsText,
  findByLabel,
  getPaging,
  type CountGroup,
} from "../config/list.ts";

// Models
import Product, {
  CATALOG_COLLATION,
  CATEGORY_LABELS,
  type ProductData,
  type ProductDocument,
} from "../models/product.model.ts";

// Schemas
import { productListSchema } from "../schemas/list.schema.ts";

const PAGE_SIZE = 12;

// The _id settles ties, so no product is repeated or missed between pages.
const SORTS: Record<string, Record<string, 1 | -1>> = {
  newest: { createdAt: -1, _id: -1 },
  "price-low": { paidPrice: 1, _id: -1 },
  "price-high": { paidPrice: -1, _id: -1 },
  rating: { rating: -1, _id: -1 },
};

const SPEC_FIELDS = ["processor", "ram", "memory", "screen", "vram", "specs.value"];

const PRODUCT_FIELDS = [
  "title",
  "price",
  "discountedPrice",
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
  "specs",
];

// Anything else in the request, including database operators, is ignored.
const pickProductFields = (body: Record<string, unknown> = {}) =>
  Object.fromEntries(
    PRODUCT_FIELDS.filter((field) => body[field] !== undefined).map((field) => [
      field,
      body[field],
    ]),
  );

export const getProductById: RequestHandler<{ id: string }> = async (req, res) => {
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

export const getProducts: RequestHandler = async (req, res) => {
  const products = await Product.find().lean();

  res.json(products);
};

export const searchProducts: RequestHandler = async (req, res) => {
  const { page, search, category, brand, discount, sort } =
    productListSchema.parse(req.query);

  const filter: QueryFilter<ProductData> = {};
  if (category) filter.category = category;
  if (brand.length > 0) filter.brand = { $in: brand };
  if (discount) filter.discountedPrice = { $gt: 0 };
  if (search) {
    const text = containsText(search);
    const categories = findByLabel(CATEGORY_LABELS, search);
    // The name of a category doesn't look in the specs: "ssd" would find laptops.
    const specs = categories.length > 0 ? [] : SPEC_FIELDS;
    filter.$or = [
      { title: text },
      { brand: text },
      { category: text },
      { category: { $in: categories } },
      ...specs.map((field) => ({ [field]: text })),
    ];
  }

  const { skip, ...paging } = getPaging(
    await Product.countDocuments(filter).collation(CATALOG_COLLATION),
    page,
    PAGE_SIZE,
  );

  const products = await Product.aggregate([
    { $match: filter },
    {
      $set: {
        paidPrice: {
          $cond: [{ $gt: ["$discountedPrice", 0] }, "$discountedPrice", "$price"],
        },
      },
    },
    { $sort: SORTS[sort] },
    { $skip: skip },
    { $limit: PAGE_SIZE },
    { $unset: "paidPrice" },
  ]).collation(CATALOG_COLLATION);

  res.json({ products, ...paging });
};

export const getBrands: RequestHandler = async (req, res) => {
  const groups = await Product.aggregate<{ _id: string; brands: string[] }>([
    { $group: { _id: "$category", brands: { $addToSet: "$brand" } } },
  ]);

  res.json(
    Object.fromEntries(
      groups.map(({ _id, brands }) => [
        _id,
        brands.sort((a, b) => a.localeCompare(b)),
      ]),
    ),
  );
};

// Returns false when the discounted price is not below the normal price.
const setDiscount = (product: ProductDocument) => {
  const { price } = product;
  const discountedPrice = Number(product.discountedPrice); // null becomes 0
  if (discountedPrice >= price) return false;

  product.discountPercentage =
    discountedPrice > 0
      ? Math.round(((price - discountedPrice) / price) * 1000) / 10
      : null;
  return true;
};

const WRONG_DISCOUNT = "Endirimli qiymət adi qiymətdən az olmalıdır";

export const createProduct: RequestHandler = async (req, res) => {
  const fields = pickProductFields(req.body);

  const product = new Product({ ...fields, rating: fields.rating || 0 });
  if (!setDiscount(product)) {
    return res.status(400).json({ message: WRONG_DISCOUNT });
  }

  const createdProduct = await product.save();
  res.status(201).json(createdProduct);
};

export const deleteProduct: RequestHandler<{ id: string }> = async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: "ID formatı yanlışdır" });
  }
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) return res.status(404).json({ message: "Məhsul tapılmadı" });
  res.json({ message: "Məhsul uğurla silindi", product });
};

export const updateProduct: RequestHandler<{ id: string }> = async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: "ID formatı yanlışdır" });
  }
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: "Məhsul tapılmadı" });

  product.set(pickProductFields(req.body));
  if (!setDiscount(product)) {
    return res.status(400).json({ message: WRONG_DISCOUNT });
  }

  // Writes only what changed, so a sale made meanwhile keeps its stock change.
  await product.save();
  res.json(product);
};

export const getCategoryCounts: RequestHandler = async (req, res) => {
  const counts = await Product.aggregate<CountGroup>([
    {
      $group: {
        _id: "$category",
        count: { $sum: 1 },
      },
    },
  ]);

  const formatted: Record<string, number> = {};
  counts.forEach((item) => {
    const key = item._id || "Digər";
    formatted[key] = item.count;
  });

  res.json(formatted);
};

// Packages
import mongoose, { type InferSchemaType } from "mongoose";

// Ignores upper and lower case. A query uses the index only with this collation.
export const CATALOG_COLLATION = { locale: "en", strength: 2 };

// The saved names and what shoppers see and search for. Keep in sync with
// client/src/utils/categories.ts.
export const CATEGORY_LABELS = {
  Laptops: "Noutbuklar",
  Monitors: "Monitorlar",
  "Graphics Cards": "Qrafik Kartlar",
  Processors: "Prosessorlar",
  Keyboards: "Klaviaturalar",
  SSD: "SSD",
  RAM: "RAM",
  Mouses: "Siçanlar",
  Headphones: "Qulaqlıqlar",
};

const productSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Məhsulun adını daxil edin"],
    },
    price: {
      type: Number,
      required: [true, "Qiyməti daxil edin"],
      min: [0.01, "Qiymət 0-dan böyük olmalıdır"],
    },
    discountedPrice: {
      type: Number,
      min: [0, "Endirimli qiymət mənfi ola bilməz"],
      default: null,
    },
    discountPercentage: {
      type: Number,
      default: null,
    },
    // null means the stock is not tracked, so there is no limit.
    stock: {
      type: Number,
      min: [0, "Stok mənfi ola bilməz"],
      validate: {
        validator: (value: number | null) => value === null || Number.isInteger(value),
        message: "Stok tam ədəd olmalıdır",
      },
      default: null,
    },
    description: {
      type: String,
      required: [true, "Məhsulun təsvirini daxil edin"],
    },
    rating: {
      type: Number,
      required: [true, "Reytinqi daxil edin"],
      min: [0, "Reytinq 0 ilə 5 arasında olmalıdır"],
      max: [5, "Reytinq 0 ilə 5 arasında olmalıdır"],
    },
    images: {
      type: Array,
      default: [],
    },
    brand: {
      type: String,
      required: [true, "Brendi daxil edin"],
    },
    category: {
      type: String,
      required: [true, "Kateqoriyanı daxil edin"],
      enum: {
        values: Object.keys(CATEGORY_LABELS),
        message: "Kateqoriya yanlışdır",
      },
    },
    ram: {
      type: String,
      default: null,
    },
    processor: {
      type: String,
      default: null,
    },
    screen: {
      type: String,
      default: null,
    },
    memory: {
      type: String,
      default: null,
    },
    vram: {
      type: String,
      default: null,
    },
    weight: {
      type: Number,
      min: [0, "Çəki mənfi ola bilməz"],
      default: null,
    },
    // What the fields above can't hold, such as the sensor of a mouse.
    specs: [
      {
        _id: false,
        label: {
          type: String,
          trim: true,
          required: [true, "Xüsusiyyətin adını daxil edin"],
        },
        value: {
          type: String,
          trim: true,
          required: [true, "Xüsusiyyətin dəyərini daxil edin"],
        },
      },
    ],
  },
  { timestamps: true },
);

productSchema.index(
  { category: 1, brand: 1 },
  { collation: CATALOG_COLLATION },
);

export type ProductData = InferSchemaType<typeof productSchema>;
export type ProductDocument = InstanceType<typeof Product>;

const Product = mongoose.model("Product", productSchema);
export default Product;

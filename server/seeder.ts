// Packages
import "dotenv/config";
import mongoose from "mongoose";

// Models
import Product from "./models/product.model.ts";

// Seed data
import { products } from "./products.ts";

const uri = process.env.MONGO_URI || "";
const host = uri.replace(/^[^:]+:\/\//, "").split("@").pop()!.split(/[/?]/)[0];
const isLocal = host
  .split(",")
  .every((name) => /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(name));

if (!isLocal && !process.argv.includes("--confirm-wipe")) {
  console.error(
    `This deletes all products on "${host}". To continue, run: node seeder.ts --confirm-wipe`,
  );
  process.exit(1);
}

await mongoose.connect(uri);

const seedData = async () => {
  try {
    await Product.deleteMany();
    await Product.insertMany(products);
    console.log("Products added");
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seedData();


import type { Product } from "@/types";

// Nearly every product has a small discount, so only the larger ones
// get a badge and a place in the home page slider.
const BIG_DISCOUNT = 7;

export const hasBigDiscount = (product: Pick<Product, "discountPercentage">) =>
  (product.discountPercentage ?? 0) >= BIG_DISCOUNT;

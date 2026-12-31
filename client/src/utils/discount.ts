import type { Product } from "@/types";

// Only the larger discounts get a place in the home page slider.
const BIG_DISCOUNT = 7;

export const hasBigDiscount = (product: Pick<Product, "discountPercentage">) =>
  (product.discountPercentage ?? 0) >= BIG_DISCOUNT;

// The number in the badge, or 0 without a discount. It comes from the two
// prices, so the badge and the crossed-out price always agree.
export const getDiscountPercent = ({
  price,
  discountedPrice,
}: Pick<Product, "price" | "discountedPrice">) =>
  discountedPrice ? Math.round((1 - discountedPrice / price) * 100) : 0;

import type { Product } from "@/types";

import { getMaxQuantity } from "@/utils";

// The first available monitor, keyboard and mouse. Without one of them there
// is no set to show.
export const getDeskSet = (products: Product[]): Product[] | null => {
  const set = ["Monitors", "Keyboards", "Mouses"].map((category) =>
    products.find(
      (product) => product.category === category && getMaxQuantity(product) > 0,
    ),
  );

  return set.every((product) => product !== undefined) ? set : null;
};

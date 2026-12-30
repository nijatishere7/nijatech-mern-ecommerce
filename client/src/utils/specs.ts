import type { Product } from "@/types";

const MAX_ROWS = 4;

// The rows of a product card. Few specs leave room for the brand.
export const getCardSpecs = (product: Product) =>
  [
    { label: "Prosessor", value: product.processor },
    { label: "RAM", value: product.ram },
    { label: "Yaddaş", value: product.memory },
    { label: "Ekran", value: product.screen },
    { label: "VRAM", value: product.vram },
    ...(product.specs ?? []),
    { label: "Brend", value: product.brand },
  ]
    .filter((spec) => spec.value)
    .slice(0, MAX_ROWS);

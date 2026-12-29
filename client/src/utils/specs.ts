import type { Product } from "@/types";

import { CATEGORY_LABELS } from "./categories";

const MAX_ROWS = 4;

// The rows of a product card. Few specs leave room for the brand and category.
export const getCardSpecs = (product: Product) => {
  const specs = [
    { label: "Prosessor", value: product.processor },
    { label: "RAM", value: product.ram },
    { label: "Yaddaş", value: product.memory },
    { label: "Ekran", value: product.screen },
    { label: "VRAM", value: product.vram },
  ].filter((spec): spec is { label: string; value: string } =>
    Boolean(spec.value),
  );

  if (specs.length >= 3) return specs.slice(0, MAX_ROWS);

  return [
    { label: "Brend", value: product.brand },
    ...specs,
    {
      label: "Kateqoriya",
      value: CATEGORY_LABELS[product.category] ?? product.category,
    },
  ];
};

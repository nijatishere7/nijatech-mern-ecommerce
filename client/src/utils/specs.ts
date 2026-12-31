import type { Product } from "@/types";

const MAX_ROWS = 4;

// "13.6 düym, 2560×1664, 60 Hz" becomes "13.6 düym, 60 Hz".
const withoutResolution = (screen: string) => screen.replace(/, \d+×\d+/, "");

// The rows of a product card. Few specs leave room for the brand. The narrow
// cards of the home page show a laptop's screen without its resolution.
export const getCardSpecs = (product: Product, isCompact = false) =>
  [
    { label: "Prosessor", value: product.processor },
    { label: "RAM", value: product.ram },
    { label: "Yaddaş", value: product.memory },
    {
      label: "Ekran",
      value:
        isCompact && product.screen && product.category === "Laptops"
          ? withoutResolution(product.screen)
          : product.screen,
    },
    { label: "VRAM", value: product.vram },
    ...(product.specs ?? []),
    { label: "Brend", value: product.brand },
  ]
    .filter((spec) => spec.value)
    .slice(0, MAX_ROWS);

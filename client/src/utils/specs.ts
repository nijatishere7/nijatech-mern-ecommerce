import type { Product } from "@/types";

const MAX_ROWS = 4;

// For the narrow cards of the home page. "13.6 düym, 2560×1664, 60 Hz" becomes
// "13.6 düym, 60 Hz", and "2 × HDMI 2.1, 1 × DisplayPort 1.4" "2 × HDMI, 1 × DP".
const shorten = (value: string) =>
  value
    .replace(/, \d+×\d+/, "")
    .replace(/(HDMI|DisplayPort) \d\.\d\w?/g, "$1")
    .replace("DisplayPort", "DP");

// The rows of a product card. Few specs leave room for the brand.
export const getCardSpecs = (product: Product, isCompact = false) =>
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
    .slice(0, MAX_ROWS)
    .map(({ label, value }) => ({
      label,
      value: isCompact && value ? shorten(value) : value,
    }));

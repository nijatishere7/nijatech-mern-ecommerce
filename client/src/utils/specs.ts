import type { Product } from "@/types";

const MAX_ROWS = 4;

// For the narrow cards where four stand in a row. "13.6 düym, 2560×1664, 60 Hz" becomes
// "13.6 düym, 60 Hz", and "2 × HDMI 2.1, 1 × DisplayPort 1.4" "2 × HDMI, 1 × DP".
const shorten = (value: string) => shortenNames(value.replace(/, \d+×\d+/, ""));

const shortenNames = (value: string) =>
  value
    .replace(/(HDMI|DisplayPort) \d\.\d\w?/g, "$1")
    .replace("DisplayPort", "DP")
    .replace(/NVIDIA GeForce |AMD Radeon /, "")
    .replace("Simsiz (2.4 GHz, Bluetooth)", "2.4 GHz, Bluetooth");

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
    .flatMap(({ label, value }) => (value ? { label, value } : []))
    .slice(0, MAX_ROWS)
    .map(({ label, value }) => ({
      label,
      value: isCompact ? shorten(value) : value,
    }));

// Names that are shorter than the numbers of a monitor.
const RESOLUTIONS: Record<string, string> = {
  "3840×2160": "4K",
  "2560×1440": "QHD",
  "1920×1080": "Full HD",
};

// For phones, where the specs stand beside the photo and each has one line.
// "Intel Core i7-13650HX" becomes "i7-13650HX", and "26.5 düym, 2560×1440, 240 Hz"
// of a monitor "26.5″, QHD, 240 Hz".
const shortenForPhone = (value: string, category: string) =>
  (category === "Monitors"
    ? shortenNames(value).replace(/\d+×\d+/, (size) => RESOLUTIONS[size] ?? size)
    : shorten(value)
  )
    .replace(/^Intel (Core (?=i\d|Ultra))?|^AMD /, "")
    .replace(" düym", "″")
    .replace(" (GtG)", "")
    .replace("Simsiz (Bluetooth)", "Bluetooth");

const PHONE_LABELS: Record<string, string> = {
  "Qrafik prosessor": "Qrafik çip",
};

// The same rows as getCardSpecs, in the same order.
export const getPhoneSpecs = (product: Product) =>
  getCardSpecs(product).map(({ label, value }) => ({
    label: PHONE_LABELS[label] ?? label,
    value: shortenForPhone(value, product.category),
  }));

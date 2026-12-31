// The files are in the ink colour. From simple-icons 16.42.0 (CC0); Gigabyte,
// Logitech and Western Digital from Wikimedia Commons; Rampage from its own site;
// G.Skill from worldvectorlogo.com.
const LOGOS_WITH_NAME = [
  "Acer",
  "AMD",
  "Asus",
  "Dell",
  "G.Skill",
  "Gigabyte",
  "HP",
  "Intel",
  "Lenovo",
  "LG",
  "Logitech",
  "Rampage",
  "Samsung",
  "Sony",
];
const SYMBOLS = [
  "Apple",
  "Corsair",
  "Kingston",
  "MSI",
  "NVIDIA",
  "Razer",
  "SteelSeries",
  "Western Digital",
];

export const getBrandLogo = (brand: string) =>
  [...LOGOS_WITH_NAME, ...SYMBOLS].includes(brand)
    ? `/images/brands/${brand.toLowerCase().replace(" ", "-")}.svg`
    : null;

// A symbol doesn't say whose it is, so the name stands beside or below it.
export const showsBrandName = (brand: string) =>
  !LOGOS_WITH_NAME.includes(brand);

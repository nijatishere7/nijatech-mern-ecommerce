// The files are in the ink colour. From simple-icons 16.42.0 (CC0); Logitech and
// Western Digital from Wikimedia Commons. There is no clean one of Rampage.
const WITH_LOGO = new Set([
  "Acer",
  "AMD",
  "Apple",
  "Asus",
  "Corsair",
  "Dell",
  "HP",
  "Intel",
  "Kingston",
  "Lenovo",
  "LG",
  "Logitech",
  "MSI",
  "NVIDIA",
  "Razer",
  "Samsung",
  "Sony",
  "SteelSeries",
  "Western Digital",
]);

export const getBrandLogo = (brand: string) =>
  WITH_LOGO.has(brand)
    ? `/images/brands/${brand.toLowerCase().replace(" ", "-")}.svg`
    : null;

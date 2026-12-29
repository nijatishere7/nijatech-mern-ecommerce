// React Router
import { Link } from "react-router";

const BRANDS = [
  "Acer",
  "Asus",
  "HP",
  "MSI",
  "Dell",
  "Lenovo",
  "Logitech",
  "Rampage",
];

export const HomePageBrands = () => {
  return (
    <div className="pt-10 lg:pt-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-2xl font-medium tracking-tighter text-ink">Brendlər</h2>
          <Link
            to="/brands"
            className="py-2.5 text-primary font-semibold hover:underline"
          >
            Bütün brendlər
          </Link>
        </div>
        <div className="grid grid-cols-4 lg:grid-cols-8 gap-2 sm:gap-3">
          {BRANDS.map((brand) => (
            <Link
              key={brand}
              to={`/products?brand=${brand}`}
              lang="en"
              className="py-3 rounded-xl bg-white text-center text-sm sm:text-base font-semibold text-ink hover:text-primary transition-colors"
            >
              {brand}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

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
    <div className="pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-xl sm:text-2xl font-bold text-ink">Brendlər</h2>
          <Link
            to="/brands"
            className="py-2.5 text-primary font-semibold hover:underline"
          >
            Bütün brendlər
          </Link>
        </div>
        <div className="grid grid-cols-4 lg:grid-cols-8 bg-white rounded-2xl border border-line p-2">
          {BRANDS.map((brand) => (
            <Link
              key={brand}
              to={`/products?brand=${brand}`}
              lang="en"
              className="py-3 rounded-xl text-center text-sm sm:text-base font-semibold text-muted hover:bg-tint hover:text-primary transition-colors"
            >
              {brand}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

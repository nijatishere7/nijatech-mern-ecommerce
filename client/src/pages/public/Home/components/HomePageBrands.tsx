// React Router
import { Link } from "react-router";

// Utils
import { getBrandLogo } from "@/utils";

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
    <div className="pt-7 lg:pt-5">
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
          {BRANDS.map((brand) => {
            const logo = getBrandLogo(brand);

            return (
              <Link
                key={brand}
                to={`/products?brand=${brand}`}
                lang="en"
                className="group h-14 sm:h-16 px-2 flex items-center justify-center rounded-xl bg-white text-sm sm:text-base font-semibold text-ink hover:text-primary transition-colors"
              >
                {logo ? (
                  <img
                    src={logo}
                    alt={brand}
                    loading="lazy"
                    className="w-16 sm:w-20 h-7 sm:h-8 object-contain group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  brand
                )}
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// React Router
import { Link } from "react-router";

// Utils
import { getBrandLogo } from "@/utils";

const BRANDS = ["Acer", "Asus", "HP", "MSI", "Lenovo", "Logitech"];

export const HomePageBrands = () => {
  return (
    <div className="pt-2 pb-8 lg:pt-8 lg:pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-2 lg:mb-3">
          <h2 className="text-2xl font-medium tracking-tighter text-ink">Brendlər</h2>
          <Link
            to="/brands"
            className="py-2.5 text-primary font-semibold hover:underline"
          >
            Bütün brendlər
          </Link>
        </div>
        <div className="grid grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-5">
          {BRANDS.map((brand) => {
            const logo = getBrandLogo(brand);
            // The logo of MSI is a dragon without letters.
            const hasName = !logo || brand === "MSI";

            return (
              <Link
                key={brand}
                to={`/products?brand=${brand}`}
                lang="en"
                className="group h-18 sm:h-24 px-3 flex items-center justify-center gap-2 sm:gap-3 rounded-2xl bg-white text-lg sm:text-2xl font-semibold tracking-tight text-ink hover:text-primary transition-colors"
              >
                {logo && (
                  <img
                    src={logo}
                    alt={hasName ? "" : brand}
                    loading="lazy"
                    className={`h-8 sm:h-11 object-contain group-hover:scale-105 transition-transform duration-300 ${
                      hasName ? "w-8 sm:w-11" : "w-20 sm:w-28"
                    }`}
                  />
                )}
                {hasName && brand}
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
};

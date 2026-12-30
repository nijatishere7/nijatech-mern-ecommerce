// Hooks
import { usePageTitle } from "@/hooks/usePageTitle";
import { useState, useMemo } from "react";

// React Router
import { Link } from "react-router";

// Icons
import { Search } from "lucide-react";

// RTK Query
import { useGetProductsQuery } from "@/redux/services/productApi";

// Components
import { ErrorMessage, Loading } from "@/components/shared";

// Utils
import { getBrandLogo } from "@/utils";

export const BrandsPage = () => {
  usePageTitle("Brendlər");

  const [searchTerm, setSearchTerm] = useState("");
  const [activeLetter, setActiveLetter] = useState("Hamısı");

  const { data: products, isError, refetch } = useGetProductsQuery();

  const counts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const { brand } of products ?? [])
      counts.set(brand, (counts.get(brand) ?? 0) + 1);
    return counts;
  }, [products]);

  const brands = [...counts.keys()].sort();

  const alphabet = ["Hamısı", ...new Set(brands.map((b) => b[0].toUpperCase()))];

  const filteredBrands = brands.filter(
    (brand) =>
      brand.toLowerCase().includes(searchTerm.toLowerCase()) &&
      (activeLetter === "Hamısı" ||
        brand[0].toUpperCase() === activeLetter),
  );

  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-medium tracking-tighter leading-none text-ink mb-5 lg:mb-8">Bütün Brendlər</h1>
        <div className="bg-white rounded-panel p-4 sm:p-6 mb-3 sm:mb-6">
          <div className="flex flex-col md:flex-row gap-4 md:gap-6 items-center justify-between">
            <div className="relative w-full md:w-96">
              <Search
                className="absolute left-4 top-1/2 -translate-y-1/2 text-muted"
                size={20}
              />
              <input
                type="text"
                placeholder="Brend axtar..."
                aria-label="Brend axtar"
                className="w-full pl-11 pr-4 py-3 border border-line rounded-xl outline-none focus:border-primary transition-all"
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              {alphabet.map((letter) => (
                <button
                  key={letter}
                  onClick={() => setActiveLetter(letter)}
                  aria-pressed={activeLetter === letter}
                  className={`min-w-11 min-h-11 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                    activeLetter === letter
                      ? "bg-primary text-white"
                      : "bg-page text-muted hover:bg-tint"
                  }`}
                >
                  {letter}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
          {filteredBrands.map((brand) => {
            const logo = getBrandLogo(brand);

            return (
              <Link
                key={brand}
                to={`/products?brand=${encodeURIComponent(brand)}`}
                className="group bg-white rounded-2xl p-4 sm:p-6 border border-transparent hover:border-primary transition-colors"
              >
                {/* Without a logo its place stays, so the names line up. */}
                <div className="h-10 sm:h-12 mb-4 sm:mb-6">
                  {logo && (
                    <img
                      src={logo}
                      alt=""
                      loading="lazy"
                      className="w-24 sm:w-28 h-full object-contain object-left"
                    />
                  )}
                </div>
                <h2
                  lang="en"
                  className="text-lg sm:text-2xl font-semibold tracking-tight group-hover:text-primary transition-colors"
                >
                  {brand}
                </h2>
                <p className="mt-1 text-sm text-muted">
                  {counts.get(brand)} məhsul
                </p>
              </Link>
            );
          })}
        </div>

        {!products &&
          (isError ? (
            <ErrorMessage
              text="Brendləri yükləmək mümkün olmadı."
              onRetry={refetch}
            />
          ) : (
            <Loading text="Brendlər yüklənir..." />
          ))}

        {products && filteredBrands.length === 0 && (
          <div className="text-center py-20 text-muted">
            <p className="text-lg">
              Axtarışınıza uyğun brend tapılmadı.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

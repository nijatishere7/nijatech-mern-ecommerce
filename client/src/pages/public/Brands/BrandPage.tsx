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
import { getBrandLogo, showsBrandName } from "@/utils";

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
            {/* Phones have only the search, unless a letter was chosen before the
                phone was turned. */}
            <div
              className={`flex flex-wrap justify-center gap-2 ${
                activeLetter === "Hamısı" ? "max-md:hidden" : ""
              }`}
            >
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
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-5">
          {filteredBrands.map((brand) => {
            const logo = getBrandLogo(brand);
            const hasName = showsBrandName(brand);
            const count = `${counts.get(brand)} məhsul`;

            return (
              <Link
                key={brand}
                to={`/products?brand=${encodeURIComponent(brand)}`}
                title={brand}
                aria-label={`${brand}, ${count}`}
                className="group min-h-38 sm:min-h-44 px-3 py-4 sm:py-5 flex flex-col text-center bg-white rounded-2xl border border-transparent hover:border-primary transition-colors"
              >
                {/* The logo or name stands in the middle, the count at the bottom. */}
                <h2
                  lang="en"
                  className="flex-1 flex flex-col items-center justify-center gap-2.5 sm:gap-3 text-lg xl:text-xl leading-tight font-semibold tracking-tight group-hover:text-primary transition-colors"
                >
                  {logo && (
                    <img
                      src={logo}
                      alt={hasName ? "" : brand}
                      loading="lazy"
                      className="w-26 sm:w-32 max-w-full h-11 sm:h-13 object-contain"
                    />
                  )}
                  {hasName && brand}
                </h2>
                <p className="mt-auto pt-3 text-sm text-muted">{count}</p>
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

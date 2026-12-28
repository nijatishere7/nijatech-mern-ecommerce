// Hooks
import { usePageTitle } from "@/hooks/usePageTitle";
import { useState, useMemo } from "react";

// React Router
import { Link } from "react-router";

// Icons
import { Search } from "lucide-react";

// RTK Query
import { useGetBrandsQuery } from "@/redux/services/productApi";

// Components
import { ErrorMessage, Loading } from "@/components/shared";

// Utils
import { BRAND_SLOGANS } from "@/utils";

export const BrandsPage = () => {
  usePageTitle("Brendlər");

  const [searchTerm, setSearchTerm] = useState("");
  const [activeLetter, setActiveLetter] = useState("Hamısı");

  const { data: brandsByCategory, isError, refetch } = useGetBrandsQuery();

  const brands = useMemo(
    () => [...new Set(Object.values(brandsByCategory ?? {}).flat())].sort(),
    [brandsByCategory],
  );

  const alphabet = ["Hamısı", ...new Set(brands.map((b) => b[0].toUpperCase()))];

  const filteredBrands = brands.filter(
    (brand) =>
      brand.toLowerCase().includes(searchTerm.toLowerCase()) &&
      (activeLetter === "Hamısı" ||
        brand[0].toUpperCase() === activeLetter),
  );

  return (
    <div className="min-h-screen">
      <div className="bg-slate-900 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl font-bold text-white mb-4">Bütün Brendlər</h1>
          <p className="text-slate-300 text-lg">
            Dünyanın aparıcı texnologiya istehsalçıları Nijatech-də
          </p>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8">
        <div className="bg-white rounded-2xl border border-gray-200 p-6 mb-12">
          <div className="flex flex-col md:flex-row gap-6 items-center justify-between">
            <div className="relative w-full md:w-96">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                size={20}
              />
              <input
                type="text"
                placeholder="Brend axtar..."
                aria-label="Brend axtar"
                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl outline-none focus:border-primary transition-all"
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              {alphabet.map((letter) => (
                <button
                  key={letter}
                  onClick={() => setActiveLetter(letter)}
                  aria-pressed={activeLetter === letter}
                  className={`min-w-10 min-h-10 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                    activeLetter === letter
                      ? "bg-primary text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {letter}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6 pb-20">
          {filteredBrands.map((brand) => (
            <Link
              key={brand}
              to={`/products?brand=${encodeURIComponent(brand)}`}
              className="group bg-white rounded-2xl p-4 sm:p-8 border border-gray-200 hover:border-primary transition-colors text-center"
            >
              <h2
                lang="en"
                className="sm:text-2xl text-xl font-bold text-gray-800 mb-2 group-hover:text-primary transition-colors uppercase"
              >
                {brand}
              </h2>
              <p className="min-h-4 text-xs text-gray-500 font-medium">
                {BRAND_SLOGANS[brand]}
              </p>
              <div className="mt-4 text-primary font-semibold text-sm group-hover:underline">
                Məhsullara bax
              </div>
            </Link>
          ))}
        </div>

        {!brandsByCategory &&
          (isError ? (
            <ErrorMessage
              text="Brendləri yükləmək mümkün olmadı."
              onRetry={refetch}
            />
          ) : (
            <Loading text="Brendlər yüklənir..." />
          ))}

        {brandsByCategory && filteredBrands.length === 0 && (
          <div className="text-center py-20 text-gray-500">
            <p className="text-xl italic">
              Axtarışınıza uyğun brend tapılmadı.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

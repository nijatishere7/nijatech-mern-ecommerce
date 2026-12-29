// Icons
import { X, Funnel, ChevronDown } from "lucide-react";

// Utils
import { CATEGORY_LABELS } from "@/utils";

// RTK Query
import { useGetBrandsQuery } from "@/redux/services/productApi";

type ProductsPageFiltersProps = {
  selectedBrands: string[];
  setSelectedBrands: (brands: string[]) => void;
  selectedCategory: string | null;
  setSelectedCategory: (category: string | null) => void;
  onClose?: () => void; // only in the phone window
};

export const ProductsPageFilters = ({
  selectedBrands,
  setSelectedBrands,
  selectedCategory,
  setSelectedCategory,
  onClose,
}: ProductsPageFiltersProps) => {
  const { data: brandsByCategory = {} } = useGetBrandsQuery();

  const handleBrandChange = (brand: string) => {
    const normalized = brand.toLowerCase();

    let updated;

    if (selectedBrands.includes(normalized)) {
      updated = selectedBrands.filter((b) => b !== normalized);
    } else {
      updated = [...selectedBrands, normalized];
    }

    setSelectedBrands(updated);
  };

  return (
    <div
      className={`${onClose ? "" : "hidden lg:block w-64 shrink-0"}`}
    >
      <div
        className={`bg-white p-6 ${onClose ? "" : "rounded-2xl border border-line sticky top-24"}`}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-gray-900 flex items-center">
            <Funnel className="h-5 w-5 mr-2 text-primary" />
            Filtrlər
          </h2>
          {onClose && (
            <button
              onClick={onClose}
              aria-label="Filtrləri bağla"
              className="p-2.5 hover:bg-gray-100 rounded-full"
            >
              <X size={24} />
            </button>
          )}
        </div>

        <div>
          {Object.entries(CATEGORY_LABELS).map(([category, label]) => {
            const brands = brandsByCategory[category] ?? [];
            const isOpen = selectedCategory === category;

            return (
              <div key={category} className="border-b border-gray-300">
                <button
                  onClick={() => setSelectedCategory(isOpen ? null : category)}
                  aria-expanded={isOpen}
                  className={`w-full py-3.5 flex items-center justify-between text-sm font-semibold transition ${
                    isOpen ? "text-primary" : "text-gray-900"
                  } hover:text-primary`}
                >
                  {label}
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${isOpen ? "rotate-180" : ""}`}
                  />
                </button>

                {isOpen && (
                  <div className="pb-4 lg:space-y-2">
                    {brands.map((brand) => (
                      <label
                        key={brand}
                        className="max-lg:py-2.5 flex items-center cursor-pointer group"
                      >
                        <input
                          type="checkbox"
                          checked={selectedBrands.includes(brand.toLowerCase())}
                          onChange={() => handleBrandChange(brand)}
                          className="w-4 h-4 text-primary border-gray-300 rounded-lg focus:ring-primary"
                        />
                        <span className="ml-2 text-sm text-gray-700 group-hover:text-primary transition">
                          {brand}
                        </span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// Hooks
import { useId } from "react";

// Icons
import { X } from "lucide-react";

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
  // The page has two copies of the filters.
  const titleId = useId();

  const { data: brandsByCategory = {} } = useGetBrandsQuery();
  const brands = (selectedCategory && brandsByCategory[selectedCategory]) || [];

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
    <section
      aria-labelledby={titleId}
      className={
        onClose
          ? "p-4.5"
          : "max-lg:hidden mt-4 p-3.5 bg-white rounded-panel"
      }
    >
      {onClose ? (
        <div className="mb-4 flex items-center justify-between">
          <h2
            id={titleId}
            className="text-3xl font-medium tracking-tighter text-ink"
          >
            Filtrlər
          </h2>
          <button
            onClick={onClose}
            aria-label="Filtrləri bağla"
            className="size-11 flex items-center justify-center rounded-full bg-page text-ink"
          >
            <X size={22} />
          </button>
        </div>
      ) : (
        <h2 id={titleId} className="sr-only">
          Filtrlər
        </h2>
      )}

      {onClose && (
        <h3 className="mb-3 font-semibold text-ink">Kateqoriyalar</h3>
      )}
      <div className={`flex flex-wrap ${onClose ? "gap-2" : "gap-0.5"}`}>
        {Object.entries(CATEGORY_LABELS).map(([category, label]) => {
          const isOpen = selectedCategory === category;

          return (
            <button
              key={category}
              onClick={() => setSelectedCategory(isOpen ? null : category)}
              aria-expanded={isOpen}
              className={`min-h-11 rounded-xl text-sm xl:text-base transition-colors ${
                onClose ? "px-4.5" : "flex-auto px-3.5"
              } ${
                isOpen
                  ? "bg-primary text-white font-semibold"
                  : `text-ink font-medium hover:text-primary ${onClose ? "bg-page" : "hover:bg-page"}`
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {brands.length > 0 && (
        <div
          className={
            onClose
              ? "mt-7"
              : "mt-3 pt-3.5 px-1 border-t border-line flex items-center gap-2"
          }
        >
          <h3
            className={`font-semibold text-ink ${onClose ? "mb-3" : "px-2 text-sm"}`}
          >
            Brendlər
          </h3>
          <div className="flex flex-wrap gap-2">
            {brands.map((brand) => (
              <label
                key={brand}
                className="min-h-11 px-4 flex items-center gap-2 rounded-xl bg-page has-checked:bg-tint text-sm font-medium text-ink hover:text-primary cursor-pointer transition-colors"
              >
                <input
                  type="checkbox"
                  checked={selectedBrands.includes(brand.toLowerCase())}
                  onChange={() => handleBrandChange(brand)}
                  className="size-4 accent-primary"
                />
                {brand}
              </label>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};

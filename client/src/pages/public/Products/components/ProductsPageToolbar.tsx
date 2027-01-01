// React
import type { ReactNode } from "react";

// Icons
import { SlidersHorizontal } from "lucide-react";

type ProductsPageToolbarProps = {
  sortBy: string;
  onSort: (sort: string) => void;
  openMobileFilters: () => void;
  children: ReactNode; // the active filters
};

export const ProductsPageToolbar = ({
  sortBy,
  onSort,
  openMobileFilters,
  children,
}: ProductsPageToolbarProps) => {
  return (
    // On phones the active filters stand below the two controls.
    <div className="mt-3.5 lg:mt-4.5 mb-5 lg:mb-7 flex flex-col-reverse lg:flex-row lg:items-center gap-x-4 gap-y-2.5">
      {children}
      <div className="lg:ml-auto shrink-0 flex gap-2">
        {/* On phones only an icon, so that the longest sort order fits beside it. */}
        <button
          onClick={openMobileFilters}
          className="btn-primary lg:hidden shrink-0 min-h-12 max-sm:w-12 px-0 sm:px-4.5 py-2"
        >
          <SlidersHorizontal className="w-5 h-5" />
          <span className="max-sm:sr-only">Filtrlər</span>
        </button>
        {/* The clear border keeps the arrow away from the round corner. */}
        <select
          aria-label="Sırala"
          value={sortBy}
          onChange={(e) => onSort(e.target.value)}
          className="min-w-0 max-sm:flex-1 min-h-12 lg:min-h-11 pl-4 border-r-12 border-transparent bg-white rounded-xl outline-none focus:ring-2 focus:ring-primary/40 text-base sm:text-sm font-medium text-ink"
        >
          <option value="newest">Ən yenilər</option>
          <option value="price-low">Qiymət: Aşağıdan yuxarıya</option>
          <option value="price-high">Qiymət: Yuxarıdan aşağıya</option>
        </select>
      </div>
    </div>
  );
};

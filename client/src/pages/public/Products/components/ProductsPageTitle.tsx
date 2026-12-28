// Icons
import { SlidersHorizontal } from "lucide-react";

// Hooks
import { usePageTitle } from "@/hooks/usePageTitle";

// Utils
import { CATEGORY_LABELS } from "@/utils";

type ProductsPageTitleProps = {
  categoryName: string | null;
  count?: number; // missing while the products load
  isDiscountPage: boolean;
  brandName: string | null;
  searchFromUrl: string | null;
  sortBy: string;
  onSort: (sort: string) => void;
  openMobileFilters: () => void;
};

export const ProductsPageTitle = ({
  categoryName,
  count,
  isDiscountPage,
  brandName,
  searchFromUrl,
  sortBy,
  onSort,
  openMobileFilters,
}: ProductsPageTitleProps) => {
  let title = "Bütün məhsullar";

  if (isDiscountPage) {
    title = "Endirimlər";
  } else if (brandName) {
    title = brandName.toUpperCase();
  } else if (categoryName) {
    title = CATEGORY_LABELS[categoryName] || categoryName;
  } else if (searchFromUrl) {
    title = `“${searchFromUrl}”`;
  }

  usePageTitle(title);

  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <div className="min-w-0">
        <h1 className="text-2xl sm:text-3xl font-bold text-ink wrap-break-word">
          {title}
        </h1>
        <p className="mt-1 text-sm text-muted">
          {count === undefined ? "Yüklənir..." : `${count} məhsul tapıldı`}
        </p>
      </div>
      <div className="flex items-center gap-3 max-sm:w-full">
        <button
          onClick={openMobileFilters}
          className="btn-secondary lg:hidden min-h-11 px-4 py-2"
        >
          <SlidersHorizontal className="w-5 h-5" />
          Filtrlər
        </button>
        <select
          aria-label="Sırala"
          value={sortBy}
          onChange={(e) => onSort(e.target.value)}
          className="min-w-0 max-sm:flex-1 min-h-11 px-3 bg-white border border-line rounded-xl outline-none focus:ring-2 focus:ring-primary/40 text-base sm:text-sm font-medium text-ink"
        >
          <option value="newest">Ən yenilər</option>
          <option value="price-low">Qiymət: Aşağıdan yuxarıya</option>
          <option value="price-high">Qiymət: Yuxarıdan aşağıya</option>
        </select>
      </div>
    </div>
  );
};

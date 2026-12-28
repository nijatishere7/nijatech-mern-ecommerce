// React
import type { ReactNode } from "react";

// Icons
import { PackageSearch, SlidersHorizontal } from "lucide-react";

// Components
import {
  EmptyState,
  Pagination,
  ProductCard2,
  ProductSkeletons,
} from "@/components/shared";

// Types
import type { Product } from "@/types";

type ProductsPageProductsProps = {
  products?: Product[]; // missing while they load
  page: number;
  pages: number;
  isFetching: boolean;
  sortBy: string;
  onSort: (sort: string) => void;
  onPage: (page: number) => void;
  onClear: () => void;
  openMobileFilters: () => void;
  children: ReactNode; // between the toolbar and the products
};

export const ProductsPageProducts = ({
  products,
  page,
  pages,
  isFetching,
  sortBy,
  onSort,
  onPage,
  onClear,
  openMobileFilters,
  children,
}: ProductsPageProductsProps) => {
  return (
    <div className="flex-1 min-w-0">
      <div className="bg-white rounded-2xl shadow-lg p-4 mb-6 flex items-center justify-between gap-4">
        <button
          onClick={openMobileFilters}
          className="lg:hidden min-h-11 flex items-center space-x-2 text-gray-700 hover:text-primary transition-colors"
        >
          <SlidersHorizontal className="w-5 h-5" />
          <span className="font-medium">Filtrlər</span>
        </button>
        <div className="flex min-w-0 items-center space-x-4">
          <span className="text-sm text-gray-600 hidden sm:block">Sırala:</span>
          <select
            aria-label="Sırala"
            value={sortBy}
            onChange={(e) => onSort(e.target.value)}
            className="w-full px-3 py-2.5 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-primary/40
            text-base sm:text-sm font-medium text-gray-700"
          >
            <option value="newest">Ən yenilər</option>
            <option value="price-low">Qiymət: Aşağıdan yuxarıya</option>
            <option value="price-high">Qiymət: Yuxarıdan aşağıya</option>
            <option value="rating">Ən yüksək reytinq</option>
          </select>
        </div>
      </div>
      {children}
      {products?.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-lg">
          <EmptyState
            icon={<PackageSearch size={56} />}
            title="Heç bir məhsul tapılmadı"
            text="Başqa söz yoxlayın və ya filtrləri təmizləyin."
          >
            <button
              onClick={onClear}
              className="px-6 py-3 rounded-xl bg-primary text-white font-semibold hover:bg-primary-dark transition-colors"
            >
              Filtrləri təmizlə
            </button>
          </EmptyState>
        </div>
      ) : (
        <div
          className={`grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6 transition-opacity ${products && isFetching ? "opacity-60" : ""}`}
        >
          {products ? (
            products.map((product) => (
              <ProductCard2 key={product._id} product={product} />
            ))
          ) : (
            <ProductSkeletons count={6} />
          )}
        </div>
      )}
      <Pagination page={page} pages={pages} onChange={onPage} />
    </div>
  );
};

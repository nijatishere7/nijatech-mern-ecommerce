// Icons
import { PackageSearch } from "lucide-react";

// Components
import {
  EmptyState,
  Pagination,
  ProductCard,
  ProductSkeletons,
} from "@/components/shared";

// Types
import type { Product } from "@/types";

type ProductsPageProductsProps = {
  products?: Product[]; // missing while they load
  page: number;
  pages: number;
  isFetching: boolean;
  onPage: (page: number) => void;
  onClear: () => void;
};

export const ProductsPageProducts = ({
  products,
  page,
  pages,
  isFetching,
  onPage,
  onClear,
}: ProductsPageProductsProps) => {
  return (
    <>
      {products?.length === 0 ? (
        <div className="bg-white rounded-panel">
          <EmptyState
            icon={<PackageSearch size={56} />}
            title="Heç bir məhsul tapılmadı"
            text="Başqa söz yoxlayın və ya filtrləri təmizləyin."
          >
            <button
              onClick={onClear}
              className="btn-primary"
            >
              Filtrləri təmizlə
            </button>
          </EmptyState>
        </div>
      ) : (
        <div
          className={`rooms grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-x-5 sm:gap-y-6 transition-opacity ${products && isFetching ? "opacity-60" : ""}`}
        >
          {products ? (
            products.map((product) => (
              <ProductCard key={product._id} product={product} hasTextButton />
            ))
          ) : (
            <ProductSkeletons count={6} />
          )}
        </div>
      )}
      <Pagination page={page} pages={pages} onChange={onPage} />
    </>
  );
};

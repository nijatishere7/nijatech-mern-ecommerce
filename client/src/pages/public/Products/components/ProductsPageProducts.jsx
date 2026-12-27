// Icons
import { PackageSearch, SlidersHorizontal } from "lucide-react";

// Components
import { Pagination, ProductCard2 } from "@/components/shared";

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
}) => {
  return (
    <div className="flex-1">
      <div className="bg-white max-sm:w-90 max-sm:mx-auto rounded-2xl shadow-lg p-4 mb-6 flex items-center justify-between">
        <button
          onClick={openMobileFilters}
          className="lg:hidden flex items-center space-x-2 text-gray-700 hover:text-blue-600 transition-colors"
        >
          <SlidersHorizontal className="w-5 h-5" />
          <span className="font-medium">Filtrlər</span>
        </button>
        <div className="flex items-center space-x-4">
          <span className="text-sm text-gray-600 hidden sm:block">Sırala:</span>
          <select
            value={sortBy}
            onChange={(e) => onSort(e.target.value)}
            className="px-3 py-2 border border-gray-200 rounded-lg outline-none 
            text-sm font-medium text-gray-700"
          >
            <option value="newest">Ən yenilər</option>
            <option value="price-low">Qiymət: Aşağıdan yuxarıya</option>
            <option value="price-high">Qiymət: Yuxarıdan aşağıya</option>
            <option value="rating">Ən yüksək reytinq</option>
          </select>
        </div>
      </div>
      {products.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-lg py-16 px-6 text-center">
          <PackageSearch size={56} className="mx-auto mb-4 text-gray-300" />
          <h2 className="text-xl font-bold text-gray-900 mb-2">
            Heç bir məhsul tapılmadı
          </h2>
          <p className="text-gray-600 mb-6">
            Başqa söz yoxlayın və ya filtrləri təmizləyin.
          </p>
          <button
            onClick={onClear}
            className="px-6 py-3 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 transition-colors"
          >
            Filtrləri təmizlə
          </button>
        </div>
      ) : (
        <div
          className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 transition-opacity ${isFetching ? "opacity-60" : ""}`}
        >
          {products.map((product) => (
            <ProductCard2 key={product._id} product={product} />
          ))}
        </div>
      )}
      <Pagination page={page} pages={pages} onChange={onPage} />
    </div>
  );
};

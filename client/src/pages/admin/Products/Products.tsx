// Hooks
import { usePageTitle } from "@/hooks/usePageTitle";
import { useState } from "react";
import { useListFilters } from "@/hooks/useListFilters";

// React Router
import { useSearchParams } from "react-router";

// Redux
import {
  useGetBrandsQuery,
  useSearchProductsQuery,
  useDeleteProductMutation,
  useGetCategoryCountsQuery,
} from "@/redux/services/productApi";

// Utils
import { CATEGORY_LABELS, formatPrice } from "@/utils";
import { confirmAction } from "@/utils/confirm";

// Toast
import toast from "react-hot-toast";

// Icons
import {
  Box,
  Gem,
  Plus,
  Star,
  Edit2,
  Search,
  Trash2,
  LayoutGrid,
} from "lucide-react";

// Components
import { StatCard } from "../StatCard";
import { EmptyList } from "../EmptyList";
import { PhoneText } from "../PhoneText";
import { ProductModal } from "./ProductModal";
import {
  ErrorMessage,
  Loading,
  Pagination,
  ProductImage,
} from "@/components/shared";

// Types
import type { Product } from "@/types";

export const ProductsPage = () => {
  usePageTitle("Məhsullar");

  const [searchParams] = useSearchParams();

  const {
    filters,
    searchText,
    hasFilters,
    setFilter,
    setSearch,
    setPage,
    reset,
  } = useListFilters(searchParams.get("search") ?? "");

  const { data, isLoading, isError, refetch } = useSearchProductsQuery(
    filters,
    { refetchOnMountOrArgChange: true },
  );

  const { data: brands } = useGetBrandsQuery();

  const { data: counts } = useGetCategoryCountsQuery();

  const [deleteProduct] = useDeleteProductMutation();

  const [isModalOpen, setIsModalOpen] = useState(false);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const handleDelete = async (id: string) => {
    const isConfirmed = await confirmAction({
      title: "Əminsiniz?",
      text: "Bu məhsul tamamilə silinəcək!",
      confirmText: "Bəli, sil!",
      isDanger: true,
    });

    if (isConfirmed) {
      try {
        await deleteProduct(id).unwrap();
        toast.success("Məhsul uğurla silindi!");
      } catch {
        toast.error("Silinmə zamanı xəta baş verdi.");
      }
    }
  };

  const handleEdit = (product: Product) => {
    setSelectedProduct(product);
    setIsModalOpen(true);
  };

  const handleAddNew = () => {
    setSelectedProduct(null);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-4 md:space-y-6">
      <h1 className="text-xl font-bold tracking-wide md:sr-only">Məhsullar</h1>
      <div className="grid grid-cols-3 gap-2 sm:gap-3 md:gap-6">
        <StatCard
          title={<PhoneText short="Cəmi">Cəmi Məhsul</PhoneText>}
          value={
            counts &&
            Object.values(counts).reduce((sum, count) => sum + count, 0)
          }
          icon={<Box />}
        />
        <StatCard
          title="Kateqoriyalar"
          value={counts && Object.keys(counts).length}
          icon={<LayoutGrid />}
        />
        <StatCard
          title="Brendlər"
          value={brands && new Set(Object.values(brands).flat()).size}
          icon={<Gem />}
        />
      </div>

      <div className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm flex flex-col lg:flex-row items-center gap-3 md:gap-4">
        <div className="relative flex-1 w-full">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
            size={18}
          />
          <input
            type="text"
            placeholder="Ad və ya brend axtar..."
            aria-label="Məhsul axtar"
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl text-base sm:text-sm outline-none focus:ring-2 focus:ring-primary/40 transition-all"
            value={searchText}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-3 w-full lg:w-auto">
          <select
            aria-label="Kateqoriyaya görə"
            className="flex-1 min-w-0 lg:flex-none pl-4 py-2.5 bg-slate-50 border border-r-12 border-transparent ring-1 ring-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-primary/40 font-medium md:font-bold text-slate-600 text-base sm:text-sm cursor-pointer hover:bg-slate-100 transition-colors"
            value={filters.category ?? ""}
            onChange={(e) => setFilter("category", e.target.value)}
          >
            <option value="">Bütün Kateqoriyalar</option>
            {Object.keys(counts ?? {}).map((cat) => (
              <option key={cat} value={cat}>
                {CATEGORY_LABELS[cat] ?? cat}
              </option>
            ))}
          </select>
          <div className="w-px h-8 bg-slate-100 hidden lg:block" />{" "}
          <button
            onClick={handleAddNew}
            aria-label="Yeni Məhsul"
            className="btn-primary max-sm:px-4 min-h-10 max-md:min-h-11 text-sm shrink-0"
          >
            <Plus size={18} />
            <span className="sm:hidden">Yeni</span>
            <span className="hidden sm:inline">Yeni Məhsul</span>
          </button>
        </div>
      </div>

      {isLoading ? (
        <Loading />
      ) : isError ? (
        <ErrorMessage text="Məhsulları yükləmək mümkün olmadı." onRetry={refetch} />
      ) : data?.products.length === 0 ? (
        <EmptyList
          text="Heç bir məhsul tapılmadı."
          onReset={hasFilters ? reset : undefined}
        />
      ) : (
        <div className="bg-white rounded-xl border border-slate-100 shadow-xs overflow-x-auto">
          <table className="card-table [--card-columns:3] w-full text-left">
            <thead className="bg-slate-50/50 text-xs font-bold uppercase text-slate-500">
              <tr>
                <th className="px-6 py-4">Məhsul / Brend</th>
                <th className="px-6 py-4">Kateqoriya</th>
                <th className="px-6 py-4">Qiymət</th>
                <th className="px-6 py-4">Stok</th>
                <th className="px-6 py-4">Reytinq</th>
                <th className="px-6 py-4 text-right">Fəaliyyət</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 max-md:divide-line text-sm">
              {data?.products.map((product) => (
                <tr
                  key={product._id}
                  className="hover:bg-slate-50/50 transition-colors"
                >
                  <td className="max-md:col-span-full px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="size-10 shrink-0 rounded-lg bg-slate-100 flex items-center justify-center overflow-hidden">
                        <ProductImage
                          src={product.images?.[0]}
                          alt={product.title}
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div>
                        <p className="font-bold text-slate-800">
                          {product.title}
                        </p>
                        <p
                          lang="en"
                          className="text-xs text-slate-500"
                        >
                          {product.brand}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td
                    data-label="Kateqoriya"
                    className="px-6 py-4 text-slate-600 font-medium"
                  >
                    {CATEGORY_LABELS[product.category] ?? product.category}
                  </td>
                  <td data-label="Qiymət" className="px-6 py-4 whitespace-nowrap">
                    {product.discountedPrice ? (
                      <div>
                        <div className="font-bold text-slate-900">
                          {formatPrice(product.discountedPrice)} AZN
                        </div>
                        <div className="text-xs text-slate-500 line-through">
                          {formatPrice(product.price)} AZN
                        </div>
                      </div>
                    ) : (
                      <div className="font-bold text-slate-900">
                        {formatPrice(product.price)} AZN
                      </div>
                    )}
                  </td>
                  <td
                    data-label="Stok"
                    className="cell-end px-6 py-4 font-semibold text-slate-600"
                  >
                    {product.stock === 0 ? (
                      <span className="text-red-600">Stokda yoxdur</span>
                    ) : (
                      (product.stock ?? "Limitsiz")
                    )}
                  </td>
                  <td
                    data-label="Reytinq"
                    className="px-6 py-4 font-bold"
                  >
                    {product.rating > 0 ? (
                      <span className="inline-flex items-center gap-1 text-amber-700">
                        <Star size={14} fill="currentColor" /> {product.rating}
                      </span>
                    ) : (
                      <span className="text-slate-500">—</span>
                    )}
                  </td>
                  <td className="max-md:col-span-2 px-6 py-4 text-right space-x-2 whitespace-nowrap">
                    <button
                      onClick={() => handleEdit(product)}
                      aria-label="Redaktə et"
                      className="p-3.5 md:p-2 hover:bg-tint text-slate-500 hover:text-primary rounded-lg transition-all"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button
                      onClick={() => handleDelete(product._id)}
                      aria-label="Sil"
                      className="p-3.5 md:p-2 hover:bg-rose-50 text-slate-500 hover:text-rose-600 rounded-lg transition-all"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination page={data?.page} pages={data?.pages} onChange={setPage} />
      {isModalOpen && (
        <ProductModal
          onClose={() => setIsModalOpen(false)}
          editData={selectedProduct}
        />
      )}
    </div>
  );
};

// Hooks
import { useState } from "react";
import { useDialog } from "@/hooks/useDialog";

// React Router
import { useSearchParams } from "react-router";

// Components
import {
  ProductsPageBanner,
  ProductsPageFilters,
  ProductsPageProducts,
} from "./components";

// Shared Components
import { Breadcrumb, ErrorMessage, Loading } from "@/components/shared";

// RTK Query
import { useSearchProductsQuery } from "@/redux/services/productApi";

export const ProductsPage = () => {
  // The address is the only place where the filters are kept. The server
  // reads the same names.
  const [searchParams, setSearchParams] = useSearchParams();

  const search = searchParams.get("search");
  const isDiscountPage = searchParams.get("discount") === "true";
  const selectedCategory = searchParams.get("category");
  const selectedBrands = searchParams
    .getAll("brand")
    .map((brand) => brand.toLowerCase());

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const closeMobileFilters = () => setMobileFiltersOpen(false);
  const mobileFilters = useDialog(mobileFiltersOpen, closeMobileFilters);

  const { data, isLoading, isFetching, error, refetch } =
    useSearchProductsQuery(searchParams.toString());

  // Another filter gives another list, so it starts from the first page.
  const setFilters = (changes: Record<string, string | string[]>) => {
    const next = new URLSearchParams(searchParams);
    next.delete("page");

    for (const [name, value] of Object.entries(changes)) {
      next.delete(name);
      [value].flat().forEach((item) => next.append(name, item));
    }

    setSearchParams(next, { state: { keepScroll: true } });
  };

  const setPage = (page: number) => {
    const next = new URLSearchParams(searchParams);
    next.set("page", String(page));
    setSearchParams(next);
  };

  const setSelectedCategory = (category: string) =>
    setFilters({ category, brand: [] });

  const setSelectedBrands = (brand: string[]) => setFilters({ brand });

  if (isLoading) return <Loading />;
  if (error || !data)
    return (
      <ErrorMessage
        text="Məhsulları yükləmək mümkün olmadı."
        onRetry={refetch}
      />
    );

  return (
    <>
      <Breadcrumb
        categoryName={isDiscountPage ? "Endirimlər" : selectedCategory}
      />
      <ProductsPageBanner
        categoryName={isDiscountPage ? "Möhtəşəm Endirimlər" : selectedCategory}
        count={data.total}
        isDiscountPage={isDiscountPage}
        brandName={selectedCategory ? null : selectedBrands.join(", ")}
        searchFromUrl={search}
      />
      <div className="bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex gap-8">
            <ProductsPageFilters
              selectedBrands={selectedBrands}
              setSelectedBrands={setSelectedBrands}
              selectedCategory={selectedCategory}
              setSelectedCategory={setSelectedCategory}
            />
            <div
              inert={!mobileFiltersOpen}
              className={`fixed inset-0 z-200 overflow-hidden transition-opacity duration-300 lg:hidden ${
                mobileFiltersOpen ? "opacity-100" : "opacity-0"
              }`}
            >
              <div
                onClick={closeMobileFilters}
                className="absolute inset-0 bg-black/40"
              />

              <div
                {...mobileFilters}
                aria-label="Filtrlər"
                className={`relative flex flex-col bg-white w-full sm:w-96 h-full shadow-xl outline-none transition-transform duration-300 ${
                  mobileFiltersOpen ? "translate-x-0" : "-translate-x-full"
                }`}
              >
                <div className="flex-1 overflow-y-auto">
                  <ProductsPageFilters
                    selectedBrands={selectedBrands}
                    setSelectedBrands={setSelectedBrands}
                    selectedCategory={selectedCategory}
                    setSelectedCategory={setSelectedCategory}
                    onClose={closeMobileFilters}
                  />
                </div>
                <div className="p-4 border-t border-gray-200">
                  <button
                    onClick={closeMobileFilters}
                    className="w-full py-3 rounded-xl bg-primary text-white font-semibold hover:bg-primary-dark transition-colors"
                  >
                    {data.total} məhsulu göstər
                  </button>
                </div>
              </div>
            </div>
            <ProductsPageProducts
              products={data.products}
              page={data.page}
              pages={data.pages}
              isFetching={isFetching}
              sortBy={searchParams.get("sort") ?? "newest"}
              onSort={(sort) => setFilters({ sort })}
              onPage={setPage}
              onClear={() => setSearchParams({})}
              openMobileFilters={() => setMobileFiltersOpen(true)}
            />
          </div>
        </div>
      </div>
    </>
  );
};

// Hooks
import { useState } from "react";

// React Router
import { useSearchParams } from "react-router";

// Components
import {
  ProductsPageBanner,
  ProductsPageFilters,
  ProductsPageProducts,
} from "./components";

// Shared Components
import { Breadcrumb } from "@/components/shared";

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

  const { data, isLoading, isFetching, error, refetch } =
    useSearchProductsQuery(searchParams.toString());

  // Another filter gives another list, so it starts from the first page.
  const setFilters = (changes) => {
    const next = new URLSearchParams(searchParams);
    next.delete("page");

    for (const [name, value] of Object.entries(changes)) {
      next.delete(name);
      [value].flat().forEach((item) => next.append(name, item));
    }

    setSearchParams(next, { state: { keepScroll: true } });
  };

  const setPage = (page) => {
    const next = new URLSearchParams(searchParams);
    next.set("page", page);
    setSearchParams(next);
  };

  const setSelectedCategory = (category) => setFilters({ category, brand: [] });

  const setSelectedBrands = (brand) => setFilters({ brand });

  if (isLoading) return <p className="py-20 text-center">Yüklənir...</p>;
  if (error)
    return (
      <div className="py-20 text-center">
        <p className="mb-4 text-gray-600">Məhsulları yükləmək mümkün olmadı.</p>
        <button
          onClick={refetch}
          className="px-6 py-3 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 transition-colors"
        >
          Yenidən cəhd et
        </button>
      </div>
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
              className={`fixed inset-0 z-50 flex transition-opacity duration-300 ${
                mobileFiltersOpen
                  ? "opacity-100 pointer-events-auto"
                  : "opacity-0 pointer-events-none"
              }`}
            >
              <div
                onClick={() => setMobileFiltersOpen(false)}
                className="absolute inset-0 bg-black/40"
              />

              <div
                className={`relative bg-white w-full h-full shadow-xl transform transition-transform duration-300 ${
                  mobileFiltersOpen ? "translate-x-0" : "-translate-x-full"
                }`}
              >
                <ProductsPageFilters
                  selectedBrands={selectedBrands}
                  setSelectedBrands={(brands) => {
                    setSelectedBrands(brands);
                    setMobileFiltersOpen(false);
                  }}
                  selectedCategory={selectedCategory}
                  setSelectedCategory={(cat) => {
                    setSelectedCategory(cat);
                    setMobileFiltersOpen(false);
                  }}
                  isMobile
                />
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

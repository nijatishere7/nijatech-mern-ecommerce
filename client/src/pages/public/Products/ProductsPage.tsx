// Hooks
import { useState } from "react";
import { useDialog } from "@/hooks/useDialog";

// React Router
import { useSearchParams } from "react-router";

// Components
import {
  ActiveFilters,
  ProductsPageBanner,
  ProductsPageFilters,
  ProductsPageProducts,
} from "./components";

// Shared Components
import { Breadcrumb, ErrorMessage, Loading } from "@/components/shared";

// RTK Query
import {
  useGetBrandsQuery,
  useSearchProductsQuery,
} from "@/redux/services/productApi";

// Utils
import { CATEGORY_LABELS } from "@/utils";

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

  const { data: brandsByCategory = {} } = useGetBrandsQuery();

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

  // Without a category the brands still make sense, with another one they don't.
  const setSelectedCategory = (category: string | null) =>
    setFilters(category ? { category, brand: [] } : { category: [] });

  const setSelectedBrands = (brand: string[]) => setFilters({ brand });

  const clearFilters = () =>
    setFilters({ search: [], discount: [], category: [], brand: [] });

  // The address has the brands in small letters.
  const getBrandName = (brand: string) =>
    Object.values(brandsByCategory)
      .flat()
      .find((name) => name.toLowerCase() === brand) ?? brand;

  const activeFilters = [
    ...(search
      ? [{ label: `“${search}”`, onRemove: () => setFilters({ search: [] }) }]
      : []),
    ...(isDiscountPage
      ? [{ label: "Endirimlər", onRemove: () => setFilters({ discount: [] }) }]
      : []),
    ...(selectedCategory
      ? [
          {
            label: CATEGORY_LABELS[selectedCategory] ?? selectedCategory,
            onRemove: () => setSelectedCategory(null),
          },
        ]
      : []),
    ...selectedBrands.map((brand) => ({
      label: getBrandName(brand),
      onRemove: () =>
        setSelectedBrands(selectedBrands.filter((name) => name !== brand)),
    })),
  ];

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
                <div className="p-4 border-t border-gray-200 flex gap-3">
                  <button
                    onClick={clearFilters}
                    className="px-5 py-3 rounded-xl border border-gray-300 text-gray-700 font-semibold hover:border-primary hover:text-primary transition-colors"
                  >
                    Təmizlə
                  </button>
                  <button
                    onClick={closeMobileFilters}
                    className="flex-1 py-3 rounded-xl bg-primary text-white font-semibold hover:bg-primary-dark transition-colors"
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
              onClear={clearFilters}
              openMobileFilters={() => setMobileFiltersOpen(true)}
            >
              <ActiveFilters filters={activeFilters} onClear={clearFilters} />
            </ProductsPageProducts>
          </div>
        </div>
      </div>
    </>
  );
};

// Components
import { ErrorMessage } from "@/components/shared";

// React Router
import { Link } from "react-router";

// Utils
import { CATEGORY_LABELS } from "@/utils";

// RTK Query
import {
  useGetProductsQuery,
  useGetCategoryCountsQuery,
} from "@/redux/services/productApi";

export const HomePageCategories = () => {
  const { data: products = [], isLoading, error, refetch } =
    useGetProductsQuery();
  const { data: categoryCounts } = useGetCategoryCountsQuery();

  const getCategoryImage = (categoryName: string) => {
    const product = products.find((p) => p.category === categoryName);
    return product?.images[0];
  };

  const categories = [
    "Laptops",
    "Monitors",
    "Keyboards",
    "Mouses",
    "Headphones",
    "RAM",
    "Graphics Cards",
    "SSD",
    "Processors",
  ];

  if (error)
    return (
      <ErrorMessage
        text="Məhsulları yükləmək mümkün olmadı."
        onRetry={refetch}
      />
    );

  return (
    <div className="pt-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-xl sm:text-2xl font-bold text-ink mb-4">
          Kateqoriyalar
        </h2>
        <div className="grid grid-cols-3 lg:grid-cols-9 gap-2 sm:gap-3">
          {categories.map((name) => (
            <Link
              key={name}
              to={`/products?category=${name}`}
              className="group flex flex-col items-center px-1 py-3 text-center bg-white rounded-2xl border border-line hover:border-primary transition-colors"
            >
              {isLoading ? (
                <span className="mb-2 block w-16 h-14 rounded-xl bg-gray-100 animate-pulse" />
              ) : (
                <img
                  src={getCategoryImage(name)}
                  alt=""
                  loading="lazy"
                  className="mb-2 w-16 h-14 object-contain group-hover:scale-105 transition-transform duration-300"
                />
              )}
              <h3 className="text-xs sm:text-sm lg:text-xs xl:text-sm font-semibold text-ink group-hover:text-primary transition-colors">
                {CATEGORY_LABELS[name]}
              </h3>
              <p className="text-xs text-muted">
                {categoryCounts
                  ? `${categoryCounts[name] || 0} məhsul`
                  : "\u00a0"}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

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
    <div className="pt-7 lg:pt-9 lg:pb-4">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="sr-only">Kateqoriyalar</h2>
        <div className="rooms grid grid-cols-3 lg:grid-cols-9 gap-x-2.5 sm:gap-x-3.5 gap-y-4.5">
          {categories.map((name) => (
            <Link
              key={name}
              to={`/products?category=${name}`}
              className="group flex flex-col text-center"
            >
              <span className="room tile-arch mb-2 h-26 lg:h-28 px-3 pb-3.5">
                {!isLoading && (
                  <img
                    src={getCategoryImage(name)}
                    alt=""
                    loading="lazy"
                    className="relative z-10 mx-auto w-full max-w-40 h-15.5 object-contain object-bottom group-hover:scale-105 origin-bottom transition-transform duration-300"
                  />
                )}
              </span>
              <h3 className="text-sm leading-tight font-semibold text-ink group-hover:text-primary transition-colors">
                {CATEGORY_LABELS[name]}
              </h3>
              <p className="text-sm text-muted">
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

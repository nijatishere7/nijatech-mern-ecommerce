// Components
import { ProductCard, ProductSkeletons } from "@/components/shared";

// RTK Query
import { useGetProductsQuery } from "@/redux/services/productApi";

// Hooks
import { useMemo, useState } from "react";

// React Router
import { Link } from "react-router";

export const HomePageProducts = () => {
  const [activeTab, setActiveTab] = useState("discount");

  const { data: products = [], isLoading, error } = useGetProductsQuery();

  const filteredProducts = useMemo(() => {
    if (!products.length) return [];

    switch (activeTab) {
      case "discount":
        return products.filter((p) => p.discountedPrice).slice(0, 8);
      case "new":
        return [...products].reverse().slice(0, 8);
      default:
        return products.slice(0, 8);
    }
  }, [products, activeTab]);

  if (error) return null;

  const tabs = [
    { id: "discount", label: "Endirimlər" },
    { id: "new", label: "Yeni məhsullar" },
  ];

  return (
    <div className="py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex justify-center sm:justify-start">
          <div className="inline-flex bg-tint p-1 rounded-2xl">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                aria-pressed={activeTab === tab.id}
                className={`px-3 sm:px-6 py-2 rounded-xl font-bold text-sm transition-all duration-300 ${
                  activeTab === tab.id
                    ? "bg-white text-primary shadow-sm"
                    : "text-muted hover:text-ink"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div
          key={activeTab}
          className="rooms staggered grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-x-5 sm:gap-y-6"
        >
          {isLoading ? (
            <ProductSkeletons count={8} />
          ) : filteredProducts.length > 0 ? (
            filteredProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))
          ) : (
            <div className="col-span-full py-20 text-center text-muted">
              Hazırda bu bölmədə məhsul tapılmadı.
            </div>
          )}
        </div>

        <div className="mt-8 text-center">
          <Link
            to="/products"
            className="btn-secondary"
          >
            Bütün məhsullara bax
          </Link>
        </div>
      </div>
    </div>
  );
};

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
      case "discount": {
        // The last card is for headphones, so that not only laptops and
        // monitors fill the list.
        const offers = products.filter((p) => p.discountedPrice);
        const last = offers.find((p) => p.category === "Headphones");
        if (!last) return offers.slice(0, 8);
        return [...offers.filter((p) => p !== last).slice(0, 7), last];
      }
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
        <div className="mb-4.5 sm:mb-6.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5">
          <div className="flex gap-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                aria-pressed={activeTab === tab.id}
                className={`min-h-11 px-4.5 rounded-xl text-sm sm:text-base transition-colors ${
                  activeTab === tab.id
                    ? "bg-primary text-white font-semibold"
                    : "bg-white text-ink font-medium hover:text-primary"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <Link
            to="/products"
            className="py-2.5 text-primary font-semibold hover:underline"
          >
            Bütün məhsullara bax
          </Link>
        </div>

        <div
          key={activeTab}
          className="rooms grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-x-5 sm:gap-y-6"
        >
          {isLoading ? (
            <ProductSkeletons count={8} />
          ) : filteredProducts.length > 0 ? (
            filteredProducts.map((product) => (
              <ProductCard key={product._id} product={product} isCompact />
            ))
          ) : (
            <div className="col-span-full py-20 text-center text-muted">
              Hazırda bu bölmədə məhsul tapılmadı.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

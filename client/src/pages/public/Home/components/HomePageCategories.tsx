// Components
import { ErrorMessage } from "@/components/shared";

// React Router
import { Link } from "react-router";

// Icons
import { ChevronLeft, ChevronRight } from "lucide-react";

// Utils
import { CATEGORY_LABELS } from "@/utils";

// Hooks
import { useState } from "react";

// RTK Query
import {
  useGetProductsQuery,
  useGetCategoryCountsQuery,
} from "@/redux/services/productApi";

// Swiper React components
import { Swiper, SwiperSlide, type SwiperClass } from "swiper/react";

// Swiper styles
import "swiper/css";

export const HomePageCategories = () => {
  const { data: products = [], isLoading, error, refetch } =
    useGetProductsQuery();
  const { data: categoryCounts } = useGetCategoryCountsQuery();

  const getCategoryImage = (categoryName: string) => {
    const product = products.find((p) => p.category === categoryName);
    return product?.images[0];
  };

  const [swiper, setSwiper] = useState<SwiperClass | null>(null);

  const categories = [
    {
      name: "Laptops",
      gradientClass: "from-blue-500 to-blue-600",
    },
    {
      name: "Monitors",
      gradientClass: "from-orange-500 to-orange-600",
    },
    {
      name: "Keyboards",
      gradientClass: "from-green-500 to-green-600",
    },
    {
      name: "Mouses",
      gradientClass: "from-purple-500 to-purple-600",
    },
    {
      name: "Headphones",
      gradientClass: "from-red-500 to-red-600",
    },
    {
      name: "RAM",
      gradientClass: "from-teal-500 to-teal-600",
    },
    {
      name: "Graphics Cards",
      gradientClass: "from-pink-500 to-pink-600",
    },
    {
      name: "SSD",
      gradientClass: "from-yellow-500 to-yellow-600",
    },
    {
      name: "Processors",
      gradientClass: "from-cyan-500 to-cyan-600",
    },
  ];

  if (error)
    return (
      <ErrorMessage
        text="Məhsulları yükləmək mümkün olmadı."
        onRetry={refetch}
      />
    );

  return (
    <>
      <div className="bg-linear-to-b from-white to-gray-50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="text-2xl sm:text-4xl font-bold text-gray-900 mb-2">
                Kateqoriyalar
              </h2>
              <p className="text-gray-600">Axtardığınızı tez tapın</p>
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => swiper?.slidePrev()}
                aria-label="Əvvəlki kateqoriyalar"
                className="p-2.5 sm:p-3 rounded-xl bg-white border border-gray-200 hover:bg-primary hover:text-white
                hover:border-primary transition-all shadow-md duration-300"
              >
                <ChevronLeft />
              </button>
              <button
                onClick={() => swiper?.slideNext()}
                aria-label="Növbəti kateqoriyalar"
                className="p-2.5 sm:p-3 rounded-xl bg-white border border-gray-200 hover:bg-primary hover:text-white
                hover:border-primary transition-all shadow-md duration-300"
              >
                <ChevronRight />
              </button>
            </div>
          </div>
          <Swiper
            spaceBetween={20}
            slidesPerView={5}
            loop={true}
            onSwiper={setSwiper}
            breakpoints={{
              320: { slidesPerView: 2, spaceBetween: 10 },
              640: { slidesPerView: 2 },
              768: { slidesPerView: 3 },
              1024: { slidesPerView: 4 },
              1280: { slidesPerView: 5 },
            }}
          >
            {categories.map((cat) => (
              <SwiperSlide key={cat.name} className="py-4">
                <Link
                  to={`/products?category=${cat.name}`}
                  className="group relative bg-white rounded-3xl overflow-hidden cursor-pointer transform hover:-translate-y-3 transition-all duration-300"
                >
                  <div
                    className={`absolute inset-0 bg-linear-to-br ${cat.gradientClass} opacity-10 group-hover:opacity-15 transition-opacity duration-300 rounded-3xl overflow-hidden`}
                  ></div>

                  <div className="relative flex flex-col items-center text-center overflow-hidden p-7  rounded-3xl shadow-lg">
                    <div className="mb-6 relative rounded-3xl">
                      <span className="relative text-6xl group-hover:scale-115 transition-transform duration-300 inline-block rounded-3xl overflow-hidden">
                        {isLoading ? (
                          <span className="block w-32 h-24 rounded-3xl bg-gray-100 animate-pulse" />
                        ) : (
                          <img
                            src={getCategoryImage(cat.name)}
                            alt={CATEGORY_LABELS[cat.name]}
                            loading="lazy"
                            className="w-32 h-24 object-contain"
                          />
                        )}
                      </span>
                    </div>
                    <h3
                      className="text-base font-bold text-gray-900 mb-2 group-hover:text-transparent group-hover:bg-clip-text 
                      group-hover:bg-linear-to-r group-hover:from-blue-600 group-hover:to-purple-600 transition-all"
                    >
                      {CATEGORY_LABELS[cat.name]}
                    </h3>
                    <p className="text-sm text-gray-500 font-medium">
                      {categoryCounts
                        ? `${categoryCounts[cat.name] || 0} məhsul`
                        : "\u00a0"}
                    </p>
                  </div>
                </Link>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </div>
    </>
  );
};

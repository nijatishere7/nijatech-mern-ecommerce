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
    <>
      <div className="py-16">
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
                hover:border-primary transition-colors"
              >
                <ChevronLeft />
              </button>
              <button
                onClick={() => swiper?.slideNext()}
                aria-label="Növbəti kateqoriyalar"
                className="p-2.5 sm:p-3 rounded-xl bg-white border border-gray-200 hover:bg-primary hover:text-white
                hover:border-primary transition-colors"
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
            {categories.map((name) => (
              <SwiperSlide key={name}>
                <Link
                  to={`/products?category=${name}`}
                  className="group flex flex-col items-center p-6 text-center bg-white rounded-2xl border border-gray-200 hover:border-primary transition-colors"
                >
                  {isLoading ? (
                    <span className="mb-6 block w-32 h-24 rounded-xl bg-gray-100 animate-pulse" />
                  ) : (
                    <img
                      src={getCategoryImage(name)}
                      alt=""
                      loading="lazy"
                      className="mb-6 w-32 h-24 object-contain group-hover:scale-105 transition-transform duration-300"
                    />
                  )}
                  <h3 className="text-base font-bold text-gray-900 mb-2 group-hover:text-primary transition-colors">
                    {CATEGORY_LABELS[name]}
                  </h3>
                  <p className="text-sm text-gray-500 font-medium">
                    {categoryCounts
                      ? `${categoryCounts[name] || 0} məhsul`
                      : "\u00a0"}
                  </p>
                </Link>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </div>
    </>
  );
};

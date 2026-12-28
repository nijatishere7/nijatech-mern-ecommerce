// Icons
import { ChevronLeft, ChevronRight } from "lucide-react";

// Components
import { Loading, ProductImage } from "@/components/shared";

// Utils
import { formatPrice, prefersReducedMotion } from "@/utils";

//React Router
import { Link } from "react-router";

// Hooks
import { useState } from "react";

// RTK Query
import { useGetProductsQuery } from "@/redux/services/productApi";

// Swiper React components
import { Swiper, SwiperSlide, type SwiperClass } from "swiper/react";

// Required modules
import { Autoplay, Pagination } from "swiper/modules";

// Swiper styles
import "swiper/css";
import "swiper/css/pagination";

export const HomePageHero = () => {
  const [swiperInstance, setSwiperInstance] = useState<SwiperClass | null>(
    null,
  );
  const [activeIndex, setActiveIndex] = useState(0);

  const { data: products, isLoading, error } = useGetProductsQuery();

  const heroProducts = products?.slice(2, 5) || [];

  if (isLoading)
    return (
      // As high as the slider, so the page below doesn't jump.
      <div className="h-232 sm:h-250 lg:h-156.5 max-lg:pt-40 lg:content-center bg-gray-100">
        <Loading />
      </div>
    );
  if (error) return null;

  return (
    <div className="relative overflow-hidden group">
      <Swiper
        modules={[Autoplay, Pagination]}
        loop={true}
        autoplay={
          !prefersReducedMotion() && { delay: 5000, disableOnInteraction: false }
        }
        onSwiper={setSwiperInstance}
        onSlideChange={(swiper) => setActiveIndex(swiper.realIndex)}
        className="mySwiper"
      >
        {heroProducts.map((product, index) => (
          <SwiperSlide key={product._id}>
            <div
              inert={index !== activeIndex}
              className="relative bg-slate-900 min-h-232 sm:min-h-250 lg:min-h-156.5 flex items-center"
            >
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 relative z-10 w-full">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                  <div className="min-w-0 text-white space-y-6">
                    {product.discountedPrice && (
                      <p className="inline-block bg-white/10 px-4 py-2 rounded-full text-sm font-semibold">
                        Endirim -{product.discountPercentage}%
                      </p>
                    )}
                    <h2 className="text-4xl sm:text-5xl lg:text-7xl wrap-break-word font-bold leading-tight">
                      {product.title}
                    </h2>
                    <p className="text-xl text-white/80 max-w-lg line-clamp-2">
                      {product.description}
                    </p>

                    <div className="flex items-center space-x-4">
                      <span className="text-4xl sm:text-5xl font-bold text-white">
                        {formatPrice(product.discountedPrice || product.price)} AZN
                      </span>
                      {product.discountedPrice && (
                        <span className="text-2xl text-slate-400 line-through">
                          {formatPrice(product.price)} AZN
                        </span>
                      )}
                    </div>

                    <Link
                      to={`/product/${product._id}`}
                      className="btn-primary mt-4 px-10 py-4 text-lg"
                    >
                      Məhsula bax
                    </Link>
                  </div>

                  {/* The button is the same link, so keyboards skip this one. */}
                  <Link
                    to={`/product/${product._id}`}
                    tabIndex={-1}
                    aria-hidden
                    className="min-w-0"
                  >
                    <div className="flex justify-center">
                      <div className="relative">
                        <ProductImage
                          src={product.images[0]}
                          alt={product.title}
                          iconSize={96}
                          loading={index === 0 ? "eager" : "lazy"}
                          fetchPriority={index === 0 ? "high" : "auto"}
                          className="relative z-10 w-112.5 max-w-full aspect-square object-contain"
                        />
                      </div>
                    </div>
                  </Link>
                </div>
              </div>
            </div>
          </SwiperSlide>
        ))}

        <button
          onClick={() => swiperInstance?.slidePrev()}
          aria-label="Əvvəlki slayd"
          className="absolute left-6 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/30 text-white p-4 rounded-full transition-all z-30 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 duration-300"
        >
          <ChevronLeft size={30} />
        </button>
        <button
          onClick={() => swiperInstance?.slideNext()}
          aria-label="Növbəti slayd"
          className="absolute right-6 top-1/2 -translate-y-1/2 bg-white/10 hover:bg-white/30 text-white p-4 rounded-full transition-all z-30 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 duration-300"
        >
          <ChevronRight size={30} />
        </button>

        <div className="absolute left-1/2 bottom-6 -translate-x-1/2 flex z-30">
          {heroProducts.map((_, index) => (
            <button
              key={index}
              onClick={() => swiperInstance?.slideToLoop(index)}
              aria-label={`Slayd ${index + 1}`}
              aria-current={activeIndex === index}
              className="group/dot size-10 flex items-center justify-center"
            >
              <span
                className={`h-2.5 rounded-full transition-all duration-500 ${
                  activeIndex === index
                    ? "bg-white w-7"
                    : "bg-white/30 w-3 group-hover/dot:bg-white/50"
                }`}
              />
            </button>
          ))}
        </div>
      </Swiper>
    </div>
  );
};

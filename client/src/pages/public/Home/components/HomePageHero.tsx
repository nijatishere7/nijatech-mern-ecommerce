// Icons
import { ChevronLeft, ChevronRight } from "lucide-react";

// Components
import { Loading, ProductImage } from "@/components/shared";

// Utils
import { formatPrice, hasBigDiscount, prefersReducedMotion } from "@/utils";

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

  const { data: products = [], isLoading, error } = useGetProductsQuery();

  // The larger discounts first, then other products if there are fewer than three.
  const heroProducts = [
    ...products.filter(hasBigDiscount),
    ...products.filter((product) => !hasBigDiscount(product)),
  ].slice(0, 3);

  if (isLoading)
    return (
      // As high as the slider, so the page below doesn't jump.
      <div className="h-150 md:h-112 content-center bg-hero">
        <Loading />
      </div>
    );
  if (error) return null;

  return (
    <div className="relative overflow-hidden group bg-hero">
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
              className="relative bg-hero text-ink min-h-150 md:min-h-112 flex items-center"
            >
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-14 relative z-10 w-full">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-12 items-center">
                  <div className="min-w-0 space-y-4">
                    {product.discountedPrice && (
                      <p className="inline-block bg-ink text-white px-3 py-1 rounded-lg text-sm font-semibold">
                        Endirim -{Math.round(product.discountPercentage ?? 0)}%
                      </p>
                    )}
                    <h2 className="text-3xl sm:text-4xl lg:text-5xl wrap-break-word font-bold leading-tight">
                      {product.title}
                    </h2>
                    <p className="text-base sm:text-lg text-ink/80 max-w-lg line-clamp-2">
                      {product.description}
                    </p>

                    <div className="flex items-baseline space-x-3">
                      <span className="text-3xl sm:text-4xl font-bold">
                        {formatPrice(product.discountedPrice || product.price)} AZN
                      </span>
                      {product.discountedPrice && (
                        <span className="text-lg sm:text-xl text-ink/70 line-through">
                          {formatPrice(product.price)} AZN
                        </span>
                      )}
                    </div>

                    <Link
                      to={`/product/${product._id}`}
                      className="btn-primary mt-2 px-8"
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
                          className="relative z-10 w-52 md:w-88 max-w-full aspect-square object-contain"
                        />
                      </div>
                    </div>
                  </Link>
                </div>
              </div>
            </div>
          </SwiperSlide>
        ))}

        {/* Only where the page has an empty margin: elsewhere they would cover
            the text and the button. Phones have the dots and swiping. */}
        <button
          onClick={() => swiperInstance?.slidePrev()}
          aria-label="Əvvəlki slayd"
          className="hidden min-[1400px]:block absolute left-6 top-1/2 -translate-y-1/2 bg-white/60 hover:bg-white text-ink p-4 rounded-full transition-all z-30 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 duration-300"
        >
          <ChevronLeft size={30} />
        </button>
        <button
          onClick={() => swiperInstance?.slideNext()}
          aria-label="Növbəti slayd"
          className="hidden min-[1400px]:block absolute right-6 top-1/2 -translate-y-1/2 bg-white/60 hover:bg-white text-ink p-4 rounded-full transition-all z-30 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 duration-300"
        >
          <ChevronRight size={30} />
        </button>

        <div className="absolute left-1/2 bottom-2 -translate-x-1/2 flex z-30">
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
                    ? "bg-ink w-7"
                    : "bg-ink/30 w-3 group-hover/dot:bg-ink/50"
                }`}
              />
            </button>
          ))}
        </div>
      </Swiper>
    </div>
  );
};

// Icons
import { ChevronLeft, ChevronRight } from "lucide-react";

// Components
import { Loading, ProductImage } from "@/components/shared";

// Utils
import {
  formatPrice,
  getDiscountPercent,
  getShortDescription,
  hasBigDiscount,
  prefersReducedMotion,
} from "@/utils";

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

// One slide for each, so that the banner doesn't show only laptops.
const CATEGORIES = ["Laptops", "Monitors", "Headphones"];

export const HomePageHero = () => {
  const [swiperInstance, setSwiperInstance] = useState<SwiperClass | null>(
    null,
  );
  const [activeIndex, setActiveIndex] = useState(0);

  const { data: products = [], isLoading, error } = useGetProductsQuery();

  // The first offer of each category, then other offers, then other products.
  const offers = products.filter(hasBigDiscount);
  const heroProducts = [
    ...new Set([
      ...CATEGORIES.flatMap(
        (name) => offers.find(({ category }) => category === name) ?? [],
      ),
      ...offers,
      ...products,
    ]),
  ].slice(0, 3);

  if (isLoading)
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* As high as the slider, so the page below doesn't jump. */}
        <div className="stage max-md:[--floor-at:80%] h-140 md:h-116 content-center rounded-panel">
          <Loading />
        </div>
      </div>
    );
  if (error) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="stage max-md:[--floor-at:80%] relative overflow-hidden rounded-panel text-ink">
        <Swiper
          modules={[Autoplay, Pagination]}
          loop={true}
          autoplay={
            !prefersReducedMotion() && {
              delay: 5000,
              disableOnInteraction: false,
            }
          }
          onSwiper={setSwiperInstance}
          onSlideChange={(swiper) => setActiveIndex(swiper.realIndex)}
          className="mySwiper"
        >
          {heroProducts.map((product, index) => (
            <SwiperSlide key={product._id}>
              <div
                inert={index !== activeIndex}
                className="relative h-full min-h-140 md:min-h-116 flex flex-col md:flex-row"
              >
                {/* The button and price stand on the floor, in the same place on
                    every slide. A long title grows upwards. On phones they stand
                    at the end of a block that has room for two title lines and two
                    lines of text. */}
                <div className="relative z-10 min-w-0 min-h-71 sm:min-h-80 md:min-h-0 md:w-1/2 px-5.5 pt-7 md:pt-10 md:pb-14 md:pl-10 md:pr-0 lg:pl-15 flex flex-col items-start gap-4 md:gap-5 md:justify-end">
                  {product.discountedPrice && (
                    <p className="bg-ink text-white px-3 py-1 rounded-lg text-sm font-semibold">
                      Endirim -{getDiscountPercent(product)}%
                    </p>
                  )}
                  <h2 className="max-w-full text-4xl sm:text-5xl md:text-4xl lg:text-5xl font-medium tracking-tighter leading-none wrap-break-word line-clamp-3 max-md:line-clamp-2 pb-1.5">
                    {product.title}
                  </h2>
                  <p className="text-base sm:text-lg max-w-sm line-clamp-3 max-md:line-clamp-2">
                    {getShortDescription(product.description)}
                  </p>

                  <div className="mt-auto md:mt-9 flex flex-wrap items-end gap-x-5 md:max-lg:gap-x-4 gap-y-3">
                    <Link
                      to={`/product/${product._id}`}
                      className="btn-primary"
                    >
                      Məhsula bax
                    </Link>
                    <p className="flex flex-col-reverse items-start whitespace-nowrap">
                      <span className="text-xl sm:text-2xl md:max-lg:text-xl font-semibold tracking-tight">
                        {formatPrice(product.discountedPrice || product.price)}{" "}
                        AZN
                      </span>
                      {product.discountedPrice && (
                        <span className="text-sm sm:text-base line-through">
                          {formatPrice(product.price)} AZN
                        </span>
                      )}
                    </p>
                  </div>
                </div>

                {/* The button is the same link, so keyboards skip this one. On
                    phones the arch stands on the floor of the whole slide. */}
                <Link
                  to={`/product/${product._id}`}
                  tabIndex={-1}
                  aria-hidden
                  className="flex-1 min-w-0 md:relative flex flex-col justify-end px-4 pb-14 md:px-7.5"
                >
                  <div className="stage-arch w-60 h-50 md:w-75 md:h-64 lg:w-88 lg:h-74" />
                  <div className="stand [--photo:80%]">
                    <ProductImage
                      src={product.images[0]}
                      alt={product.title}
                      iconSize={96}
                      loading={index === 0 ? "eager" : "lazy"}
                      fetchPriority={index === 0 ? "high" : "auto"}
                      className="relative z-10 mx-auto w-(--photo) h-46 md:h-60 lg:h-72 object-contain object-bottom"
                    />
                  </div>
                </Link>
              </div>
            </SwiperSlide>
          ))}

          <div className="absolute left-1/2 bottom-1 -translate-x-1/2 flex z-30">
            {/* Phones have the dots and swiping. */}
            <button
              onClick={() => swiperInstance?.slidePrev()}
              aria-label="Əvvəlki slayd"
              className="hidden md:flex size-11 items-center justify-center rounded-full hover:bg-white/50 transition-colors"
            >
              <ChevronLeft size={20} />
            </button>
            {heroProducts.map((_, index) => (
              <button
                key={index}
                onClick={() => swiperInstance?.slideToLoop(index)}
                aria-label={`Slayd ${index + 1}`}
                aria-current={activeIndex === index}
                className="group/dot size-11 flex items-center justify-center"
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
            <button
              onClick={() => swiperInstance?.slideNext()}
              aria-label="Növbəti slayd"
              className="hidden md:flex size-11 items-center justify-center rounded-full hover:bg-white/50 transition-colors"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </Swiper>
      </div>
    </div>
  );
};

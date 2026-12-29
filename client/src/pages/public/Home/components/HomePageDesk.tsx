// Components
import { ProductImage } from "@/components/shared";

// React Router
import { Link } from "react-router";

// Utils
import { formatPrice } from "@/utils";
import { getDeskSet } from "../getDeskSet";

// RTK Query
import { useGetProductsQuery } from "@/redux/services/productApi";

export const HomePageDesk = () => {
  const { data: products = [] } = useGetProductsQuery();

  const deskSet = getDeskSet(products);
  if (!deskSet) return null;

  const [monitor, keyboard, mouse] = deskSet;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2 lg:pt-8">
      <section
        aria-labelledby="desk-title"
        className="grid lg:grid-cols-5 rounded-panel overflow-hidden bg-white"
      >
        {/* The links are in the list, so the photos are only decoration. */}
        <div className="desk lg:col-span-3 min-w-0 px-4.5 pt-7 pb-5.5 md:px-7.5 md:pt-11 md:pb-8.5">
          <div className="stand w-2/3 mx-auto">
            <ProductImage
              src={monitor.images[0]}
              alt=""
              iconSize={64}
              loading="lazy"
              className="relative z-10 w-full h-52 md:h-80 object-contain object-bottom"
            />
          </div>
          <div className="mt-1 flex items-center justify-center gap-4.5 md:gap-7.5">
            <div className="w-50 h-20 md:w-78 md:h-32">
              <ProductImage
                src={keyboard.images[0]}
                alt=""
                iconSize={40}
                loading="lazy"
                className="size-full object-contain"
              />
            </div>
            <div className="w-11 h-20 md:w-16 md:h-28">
              <ProductImage
                src={mouse.images[0]}
                alt=""
                iconSize={40}
                loading="lazy"
                className="size-full object-contain"
              />
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 min-w-0 p-6 md:p-12 flex flex-col justify-center gap-3.5">
          <h2
            id="desk-title"
            className="text-3xl lg:text-5xl font-medium tracking-tighter text-ink"
          >
            Masa üçün
          </h2>
          <ul>
            {deskSet.map((product) => (
              <li key={product._id} className="border-b border-line">
                <Link
                  to={`/product/${product._id}`}
                  className="flex justify-between gap-3 py-3.5 text-ink hover:text-primary transition-colors"
                >
                  <span className="min-w-0 wrap-break-word">
                    {product.title}
                  </span>
                  <span className="font-semibold whitespace-nowrap">
                    {formatPrice(product.discountedPrice || product.price)} AZN
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
};

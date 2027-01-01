// Components
import { ProductImage } from "@/components/shared";

// React Router
import { Link } from "react-router";

// Utils
import { formatPrice, getDiscountPercent, getMaxQuantity } from "@/utils";

// RTK Query
import { useGetProductsQuery } from "@/redux/services/productApi";

export const HomePageHeadphones = () => {
  const { data: products = [] } = useGetProductsQuery();

  const headphones = products
    .filter(
      (product) =>
        product.category === "Headphones" &&
        getDiscountPercent(product) > 0 &&
        getMaxQuantity(product) > 0,
    )
    .slice(0, 2);
  if (headphones.length === 0) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2 lg:pt-8">
      <section
        aria-labelledby="headphones-title"
        className="grid lg:grid-cols-5 rounded-panel overflow-hidden bg-white"
      >
        {/* The links are in the list, so the photos are only decoration. */}
        <div className="stage lg:col-span-3 min-w-0 px-4.5 pt-6 pb-5 md:px-7.5 md:pt-11 md:pb-10 flex items-end justify-center gap-4 md:gap-10">
          {headphones.map((product) => (
            <div key={product._id} className="stand w-2/5">
              <ProductImage
                src={product.images[0]}
                alt=""
                iconSize={64}
                loading="lazy"
                className="relative z-10 w-full h-40 md:h-72 object-contain object-bottom"
              />
            </div>
          ))}
        </div>

        <div className="lg:col-span-2 min-w-0 px-5.5 pt-5 pb-3 md:p-12 flex flex-col justify-center gap-1.5 md:gap-3.5">
          <h2
            id="headphones-title"
            className="text-2xl md:text-3xl lg:text-4xl font-medium tracking-tighter text-ink"
          >
            Endirimli qulaqlıqlar
          </h2>
          <ul className="divide-y divide-line">
            {headphones.map((product) => (
              <li key={product._id}>
                <Link
                  to={`/product/${product._id}`}
                  className="flex items-center justify-between gap-3 py-3 md:py-3.5 text-ink hover:text-primary transition-colors"
                >
                  <span className="min-w-0 wrap-break-word">
                    {product.title}
                  </span>
                  <span className="flex flex-col items-end leading-tight whitespace-nowrap">
                    <span className="text-sm text-muted line-through">
                      {formatPrice(product.price)} AZN
                    </span>
                    <span className="font-semibold">
                      {formatPrice(product.discountedPrice!)} AZN
                    </span>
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

// Hooks
import { useState } from "react";

// React Router
import { Link } from "react-router";

// Redux
import { useDispatch, useSelector } from "react-redux";
import { toggleWishlist } from "@/redux/slices/wishlistSlice";
import type { RootState } from "@/redux/store";

// Icons
import { Check, Heart, Plus, ShoppingCart } from "lucide-react";

// Utils
import {
  formatPrice,
  getCardSpecs,
  getMaxQuantity,
  getShortTitle,
  hasBigDiscount,
} from "@/utils";
import { useAddToCart } from "@/hooks/useAddToCart";

// Components
import { ProductImage } from "./ProductImage";

// Types
import type { Product } from "@/types";

type ProductCardProps = {
  product: Product;
  onAddToCart?: (product: Product) => boolean; // false when it wasn't added
  isCompact?: boolean; // shorter texts and a cart icon, for the narrow cards of the home page
  hasTextButton?: boolean; // "Səbətə at" instead of the plus, for three cards in a row
};

// How much of the room's width a photo and its shadow fill. The corners of a
// wider photo would stick out of the arch. SSDs and keyboards are long and flat,
// so they look larger than other products of the same width.
const PHOTO_WIDTHS: Record<string, string> = {
  SSD: "[--photo:78%]",
  Keyboards: "[--photo:76%]",
};
const PHOTO_WIDTH = "[--photo:88%]";

export const ProductCard = ({
  product,
  onAddToCart,
  isCompact,
  hasTextButton,
}: ProductCardProps) => {
  const dispatch = useDispatch();

  const addToCart = useAddToCart();

  const isSoldOut = getMaxQuantity(product) === 0;

  const [isAdded, setIsAdded] = useState(false);

  const isWishlisted = useSelector((state: RootState) =>
    state.wishlist?.items?.some((item) => item._id === product._id),
  );

  const handleAddToCart = () => {
    if (!(onAddToCart ?? addToCart)(product)) return;

    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 2000);
  };

  return (
    // On phones a white card with the photo on the left. On wider screens the
    // photo stands on top, in an arch.
    <article className="group relative flex max-sm:gap-3 max-sm:p-2.5 max-sm:pr-3 max-sm:rounded-2xl max-sm:bg-white sm:flex-col">
      <div
        className={`room room-arch shrink-0 max-sm:w-26.5 max-sm:min-h-42 px-1.5 pb-6 sm:h-67 sm:px-3.5 sm:pb-8 ${
          PHOTO_WIDTHS[product.category] ?? PHOTO_WIDTH
        }`}
      >
        {hasBigDiscount(product) && (
          <div className="absolute top-4.5 left-1/2 -translate-x-1/2 z-20 bg-white text-ink text-xs sm:text-sm font-semibold px-2.5 py-1 rounded-lg">
            -{Math.round(product.discountPercentage ?? 0)}%
          </div>
        )}
        <ProductImage
          src={product?.images[0]}
          alt={product?.title}
          iconSize={48}
          loading="lazy"
          className="relative z-10 mx-auto w-(--photo) h-20 sm:h-37 object-contain object-bottom group-hover:scale-105 origin-bottom transition-transform duration-300"
        />
      </div>

      <div className="flex-1 min-w-0 flex flex-col sm:px-3 sm:pt-4.5 sm:pb-3.5 sm:bg-white sm:rounded-b-2xl">
        {/* The link covers the whole card; the buttons lie above it. Two title
            lines and four spec rows keep their room, so all cards are as high. */}
        <h3 className="max-sm:mt-1.5 sm:min-h-[2lh] px-2 sm:px-2.5 text-[17px] sm:text-[19px] leading-tight tracking-tight font-semibold text-ink wrap-break-word group-hover:text-primary transition-colors">
          <Link
            to={`/product/${product._id}`}
            className="after:absolute after:inset-0 after:z-20"
          >
            {isCompact ? getShortTitle(product.title) : product.title}
          </Link>
        </h3>

        <dl className="mt-1.5 sm:min-h-32 text-xs sm:text-sm">
          {getCardSpecs(product, isCompact).map(({ label, value }) => (
            <div
              key={label}
              className="flex justify-between gap-2 px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-lg odd:bg-row"
            >
              <dt className="shrink-0 text-muted">{label}</dt>
              <dd className="min-w-0 wrap-break-word text-right font-semibold text-ink">
                {value}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-auto pt-2 sm:pt-3 pl-2 sm:pl-2.5 flex flex-wrap items-end justify-between gap-1.5">
          <p className="flex flex-col whitespace-nowrap tracking-tight">
            {product?.discountedPrice && (
              <span className="text-xs sm:text-sm text-muted line-through">
                {formatPrice(product.price)} AZN
              </span>
            )}
            <span className="text-lg sm:text-xl font-semibold text-ink">
              {formatPrice(product?.discountedPrice || product?.price)} AZN
            </span>
          </p>

          <div className="relative z-30 ml-auto flex items-center gap-1">
            <button
              onClick={() => dispatch(toggleWishlist(product))}
              aria-label={`${product.title}: istək siyahısına əlavə et`}
              aria-pressed={Boolean(isWishlisted)}
              className={`size-11 sm:size-12 flex items-center justify-center rounded-full transition-colors ${
                isWishlisted
                  ? "bg-red-50 text-red-600"
                  : "text-muted hover:bg-page hover:text-red-600"
              }`}
            >
              <Heart size={20} fill={isWishlisted ? "currentColor" : "none"} />
            </button>
            {isSoldOut ? (
              <button
                disabled
                className="w-min h-11 sm:h-12 px-3.5 rounded-full bg-tint text-xs leading-tight font-semibold text-muted cursor-not-allowed"
              >
                Stokda yoxdur
              </button>
            ) : (
              <button
                onClick={handleAddToCart}
                disabled={isAdded}
                className={`btn-primary size-11 sm:size-12 p-0 rounded-full disabled:opacity-100 ${
                  hasTextButton ? "lg:w-auto lg:min-w-26 lg:px-4 lg:text-sm" : ""
                } ${isAdded ? "bg-green-700" : ""}`}
              >
                {isAdded ? (
                  <Check size={20} />
                ) : isCompact ? (
                  <ShoppingCart size={20} />
                ) : (
                  <Plus size={20} className={hasTextButton ? "lg:hidden" : ""} />
                )}
                <span
                  className={
                    hasTextButton && !isAdded
                      ? "max-lg:sr-only whitespace-nowrap"
                      : "sr-only"
                  }
                >
                  {isAdded ? "Əlavə edildi" : "Səbətə at"}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};

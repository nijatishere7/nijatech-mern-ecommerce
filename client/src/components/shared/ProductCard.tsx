// Hooks
import { useState } from "react";

// React Router
import { Link } from "react-router";

// Redux
import { useDispatch, useSelector } from "react-redux";
import { toggleWishlist } from "@/redux/slices/wishlistSlice";
import type { RootState } from "@/redux/store";

// Icons
import { ShoppingCart, Check, Heart } from "lucide-react";

// Utils
import { formatPrice, getMaxQuantity } from "@/utils";
import { useAddToCart } from "@/hooks/useAddToCart";

// Components
import { ProductImage } from "./ProductImage";

// Types
import type { Product } from "@/types";

// Nearly every product has a small discount, so only the larger ones get a badge.
const MIN_BADGE_DISCOUNT = 7;

type ProductCardProps = {
  product: Product;
  onAddToCart?: (product: Product) => boolean; // false when it wasn't added
};

export const ProductCard = ({ product, onAddToCart }: ProductCardProps) => {
  const dispatch = useDispatch();

  const addToCart = useAddToCart();

  const isSoldOut = getMaxQuantity(product) === 0;

  const [isAdded, setIsAdded] = useState(false);

  const isWishlisted = useSelector((state: RootState) =>
    state.wishlist?.items?.some((item) => item._id === product._id),
  );

  const discount = product.discountPercentage ?? 0;

  const specs = [
    product.ram,
    product.memory,
    product.processor,
    product.vram,
    product.screen,
  ]
    .filter(Boolean)
    .slice(0, 3)
    .join(" · ");

  const handleAddToCart = () => {
    if (!(onAddToCart ?? addToCart)(product)) return;

    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 2000);
  };

  return (
    <div className="group relative bg-white flex flex-col rounded-2xl border border-line hover:border-primary hover:shadow-lg transition-all duration-300 overflow-hidden">
      <button
        onClick={() => dispatch(toggleWishlist(product))}
        aria-label={`${product.title}: istək siyahısına əlavə et`}
        aria-pressed={Boolean(isWishlisted)}
        className={`absolute top-2 right-2 sm:top-4 sm:right-4 z-30 p-2.5 rounded-full transition-all duration-300 ${
          isWishlisted
            ? "bg-red-50 text-red-500"
            : "bg-white/90 text-muted hover:text-red-500"
        }`}
      >
        <Heart size={20} fill={isWishlisted ? "currentColor" : "none"} />
      </button>
      <div className="aspect-4/3 p-4 sm:p-6 flex items-center justify-center relative overflow-hidden">
        {discount >= MIN_BADGE_DISCOUNT && (
          <div className="absolute top-3 left-3 sm:top-4 sm:left-4 bg-sale text-ink text-xs font-bold px-2 py-1 rounded-lg z-10">
            -{Math.round(discount)}%
          </div>
        )}
        <ProductImage
          src={product?.images[0]}
          alt={product?.title}
          iconSize={48}
          loading="lazy"
          className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
        />
      </div>

      <div className="flex-1 flex flex-col p-3 sm:p-5">
        <p className="text-xs text-muted mb-1">{product?.brand}</p>
        {/* The link covers the whole card; the buttons lie above it. */}
        <h3 className="text-sm font-bold text-ink line-clamp-2 group-hover:text-primary transition-colors">
          <Link
            to={`/product/${product._id}`}
            className="after:absolute after:inset-0 after:z-20"
          >
            {product?.title}
          </Link>
        </h3>

        {specs && <p className="mt-1 text-xs text-muted truncate">{specs}</p>}

        <div className="flex max-sm:flex-col-reverse sm:flex-wrap-reverse sm:items-baseline gap-x-2 mt-auto pt-3 mb-3 whitespace-nowrap">
          <span className="text-base sm:text-xl tracking-tight font-bold text-ink">
            {formatPrice(product?.discountedPrice || product?.price)} AZN
          </span>
          {product?.discountedPrice && (
            <span className="text-sm text-muted line-through">
              {formatPrice(product.price)} AZN
            </span>
          )}
        </div>

        <div className="relative z-30 flex">
          <button
            onClick={handleAddToCart}
            disabled={isAdded || isSoldOut}
            className={`btn-primary flex-1 px-2 sm:px-4 py-2.5 text-sm ${
              isSoldOut
                ? "bg-gray-200 text-gray-600 disabled:opacity-100"
                : isAdded
                  ? "bg-green-700 disabled:opacity-100"
                  : ""
            }`}
          >
            {isSoldOut ? (
              "Stokda yoxdur"
            ) : isAdded ? (
              <>
                <Check size={16} /> Əlavə edildi
              </>
            ) : (
              <>
                <ShoppingCart size={16} /> Səbətə at
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

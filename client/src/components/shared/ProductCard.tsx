// Hooks
import { useState } from "react";

// React Router
import { Link } from "react-router";

// Redux
import { useDispatch, useSelector } from "react-redux";
import { toggleWishlist } from "@/redux/slices/wishlistSlice";
import type { RootState } from "@/redux/store";

// Icons
import { Star, ShoppingCart, Check, Heart } from "lucide-react";

// Utils
import { formatPrice, getMaxQuantity } from "@/utils";
import { useAddToCart } from "@/hooks/useAddToCart";

// Components
import { ProductImage } from "./ProductImage";

// Types
import type { Product } from "@/types";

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

  const handleAddToCart = () => {
    if (!(onAddToCart ?? addToCart)(product)) return;

    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 2000);
  };

  return (
    <div className="group relative bg-white flex flex-col rounded-2xl border border-gray-200 hover:border-primary hover:shadow-lg transition-all duration-300 overflow-hidden">
      <button
        onClick={() => dispatch(toggleWishlist(product))}
        aria-label={`${product.title}: istək siyahısına əlavə et`}
        aria-pressed={Boolean(isWishlisted)}
        className={`absolute top-2 right-2 sm:top-4 sm:right-4 z-30 p-2.5 rounded-full transition-all duration-300 ${
          isWishlisted
            ? "bg-red-50 text-red-500 shadow-md"
            : "bg-white/90 text-gray-500 hover:text-red-500 shadow-sm"
        }`}
      >
        <Heart size={20} fill={isWishlisted ? "currentColor" : "none"} />
      </button>
      <div className="aspect-square p-4 sm:p-8 flex items-center justify-center relative overflow-hidden">
        {product?.discountPercentage && (
          <div className="absolute top-3 left-3 sm:top-4 sm:left-4 bg-green-700 text-white text-xs font-bold px-3 py-1 rounded-full z-10">
            -{product.discountPercentage}%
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
        <div className="mb-2">
          <span className="text-xs font-semibold text-primary bg-blue-50 px-2 py-1 rounded-lg">
            {product?.brand}
          </span>
        </div>
        {/* The link covers the whole card; the buttons lie above it. */}
        <h3 className="text-sm font-bold text-gray-900 line-clamp-2 h-10 mb-2 group-hover:text-primary transition-colors">
          <Link
            to={`/product/${product._id}`}
            className="after:absolute after:inset-0 after:z-20"
          >
            {product?.title}
          </Link>
        </h3>

        <div className="flex items-center mb-3">
          <div
            role="img"
            aria-label={`Reytinq: ${product?.rating} / 5`}
            className="flex gap-0.5"
          >
            {[...Array(5)].map((_, index) => (
              <Star
                key={index}
                className={`size-3.5 ${
                  index < Math.round(product?.rating)
                    ? "text-yellow-400 fill-yellow-400"
                    : "text-gray-300"
                }`}
              />
            ))}
          </div>
          <span className="text-xs font-semibold text-gray-500 ml-2" aria-hidden>
            ({product?.rating})
          </span>
        </div>

        <div className="flex max-sm:flex-col-reverse sm:flex-wrap sm:items-baseline gap-x-2 mb-4 max-sm:h-12 whitespace-nowrap">
          <span className="text-base sm:text-xl tracking-tight font-bold text-slate-900">
            {formatPrice(product?.discountedPrice || product?.price)} AZN
          </span>
          {product?.discountedPrice && (
            <span className="text-sm text-gray-500 line-through">
              {formatPrice(product.price)} AZN
            </span>
          )}
        </div>

        <div className="relative z-30 mt-auto flex gap-2">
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
          <Link
            to={`/product/${product._id}`}
            className="btn-secondary max-sm:hidden px-4 py-2.5 text-sm"
          >
            Ətraflı
          </Link>
        </div>
      </div>
    </div>
  );
};

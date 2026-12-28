// Hooks
import { useState, type MouseEvent } from "react";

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

export const ProductCard2 = ({ product }: { product: Product }) => {
  const dispatch = useDispatch();

  const addToCart = useAddToCart();

  const isSoldOut = getMaxQuantity(product) === 0;

  const [isAdded, setIsAdded] = useState(false);

  const isWishlisted = useSelector((state: RootState) =>
    state.wishlist?.items?.some((item) => item._id === product._id),
  );

  const handleWishlist = (e: MouseEvent) => {
    e.stopPropagation();
    dispatch(toggleWishlist(product));
  };

  const handleAddToCart = (e: MouseEvent) => {
    e.stopPropagation();

    if (!addToCart(product)) return;

    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 2000);
  };

  return (
    <div className="group relative bg-white rounded-2xl border border-gray-200 hover:border-blue-400 hover:shadow-2xl transition-all duration-300 overflow-hidden cursor-pointer transform hover:-translate-y-2">
      <button
        onClick={handleWishlist}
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
      <div className="aspect-square bg-linear-to-br from-gray-50 via-white to-gray-100 p-4 sm:p-8 flex items-center justify-center relative overflow-hidden">
        {product?.discountPercentage && (
          <div className="absolute top-3 left-3 sm:top-4 sm:left-4 bg-green-700 text-white text-xs font-bold px-3 py-1 rounded-full z-10">
            -{product.discountPercentage}%
          </div>
        )}
        <div className="absolute inset-0 bg-blue-500 opacity-0 group-hover:opacity-5 transition-opacity duration-300"></div>
        <ProductImage
          src={product?.images[0]}
          alt={product?.title}
          iconSize={48}
          loading="lazy"
          className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-300 relative z-10"
        />
      </div>

      <div className="p-3 sm:p-5">
        <div className="mb-2">
          <span className="text-xs font-semibold text-primary bg-blue-50 px-2 py-1 rounded">
            {product?.brand}
          </span>
        </div>
        {/* The link covers the whole card; the buttons lie above it. */}
        <h3 className="text-sm font-bold text-gray-900 line-clamp-2 h-10 group-hover:text-primary transition-colors">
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

        <div className="flex max-sm:flex-col-reverse sm:items-baseline sm:space-x-2 mb-4 max-sm:h-12">
          <span className="text-lg sm:text-2xl font-bold text-slate-900">
            {formatPrice(product?.discountedPrice || product?.price)} AZN
          </span>
          {product?.discountedPrice && (
            <span className="text-sm text-gray-500 line-through">
              {formatPrice(product.price)} AZN
            </span>
          )}
        </div>

        <div className="relative z-30 flex gap-2">
          <button
            onClick={handleAddToCart}
            disabled={isAdded || isSoldOut}
            className={`flex-1 py-2.5 px-2 sm:px-4 rounded-lg font-medium transition-all duration-300 flex items-center justify-center space-x-2 
              ${
                isSoldOut
                  ? "bg-gray-200 text-gray-600 cursor-not-allowed"
                  : isAdded
                    ? "bg-green-700 text-white"
                    : "bg-primary text-white hover:bg-primary-dark"
              }`}
          >
            {isSoldOut ? (
              <span className="text-sm">Stokda yoxdur</span>
            ) : isAdded ? (
              <>
                <Check className="h-4 w-4" />{" "}
                <span className="text-sm">Əlavə edildi</span>
              </>
            ) : (
              <>
                <ShoppingCart className="h-4 w-4" />{" "}
                <span className="text-sm">Səbətə at</span>
              </>
            )}
          </button>
          <Link
            to={`/product/${product._id}`}
            className="max-sm:hidden px-4 py-2.5 border border-gray-300 rounded-lg font-medium hover:border-primary hover:bg-blue-50 transition-colors text-sm text-gray-700"
          >
            Bax
          </Link>
        </div>
      </div>
    </div>
  );
};

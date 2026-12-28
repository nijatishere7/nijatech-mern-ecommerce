// Hooks
import { useState, type MouseEvent } from "react";

// React Router
import { Link } from "react-router";

// Redux
import { useDispatch, useSelector } from "react-redux";
import { toggleWishlist } from "@/redux/slices/wishlistSlice";
import type { RootState } from "@/redux/store";

// Icons
import { ShoppingCart, Check, Heart } from "lucide-react";

// Toast
import toast from "react-hot-toast";

// Utils
import { formatPrice, getMaxQuantity } from "@/utils";
import { useAddToCart } from "@/hooks/useAddToCart";

// Components
import { ProductImage } from "./ProductImage";

// Types
import type { Product } from "@/types";

export const ProductCard = ({ product }: { product: Product }) => {
  const dispatch = useDispatch();

  const addToCart = useAddToCart();

  const isSoldOut = getMaxQuantity(product) === 0;

  const [isAdded, setIsAdded] = useState(false);

  const isWishlisted = useSelector((state: RootState) =>
    state.wishlist?.items?.some((item) => item._id === product._id),
  );

  const handleWishlist = (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch(toggleWishlist(product));

    if (!isWishlisted) {
      toast.success("İstək siyahısına əlavə edildi", {
        style: {
          borderRadius: "6px",
          background: "#15803d",
          color: "#fff",
          padding: "12px",
        },
        iconTheme: {
          primary: "#3b82f6",
          secondary: "#fff",
        },
      });
    }
  };

  const handleAddToCart = () => {
    if (!addToCart(product)) return;

    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 2000);
  };

  return (
    <div className="group relative bg-white rounded-2xl border border-gray-200 hover:border-blue-400 hover:shadow-2xl transition-all duration-300 overflow-hidden cursor-pointer transform hover:-translate-y-1">
      <button
        onClick={handleWishlist}
        aria-label={`${product.title}: istək siyahısına əlavə et`}
        aria-pressed={Boolean(isWishlisted)}
        className="absolute top-2 right-2 sm:top-4 sm:right-4 z-30 p-2.5 rounded-full bg-white/80 backdrop-blur-sm border border-gray-100 shadow-sm hover:scale-110 transition-all group/wish"
      >
        <Heart
          size={18}
          className={`${isWishlisted ? "fill-red-500 text-red-500" : "text-gray-500 group-hover/wish:text-red-500"} transition-colors`}
        />
      </button>
      <div className="aspect-square bg-linear-to-br from-gray-50 via-white to-gray-100 p-4 sm:p-8 flex items-center justify-center relative overflow-hidden">
        {product?.discountPercentage && (
          <div className="absolute top-3 left-3 sm:top-4 sm:left-4 bg-green-700 text-white text-xs font-bold px-3 py-1 rounded-full z-20">
            -{product.discountPercentage}%
          </div>
        )}
        <div className="absolute inset-0 bg-blue-500 opacity-0 group-hover:opacity-5 transition-opacity duration-300"></div>
        <ProductImage
          src={product?.images[0]}
          alt={product?.title}
          iconSize={48}
          loading="lazy"
          className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-500 relative z-10"
        />
      </div>

      <div className="p-3 sm:p-5">
        {/* The link covers the whole card; the buttons lie above it. */}
        <h3 className="text-sm font-bold text-gray-900 mb-3 line-clamp-2 h-10 group-hover:text-primary transition-colors">
          <Link
            to={`/product/${product._id}`}
            className="after:absolute after:inset-0 after:z-20"
          >
            {product?.title}
          </Link>
        </h3>

        <div className="mb-4">
          <p className="text-xs text-gray-500 line-clamp-1 font-medium">
            {product?.description}
          </p>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
          <p className="text-lg sm:text-xl font-bold text-slate-900">
            {formatPrice(product?.discountedPrice || product?.price)} AZN
          </p>
        </div>

        <div className="relative z-30 flex gap-2 mt-4">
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
            Ətraflı
          </Link>
        </div>
      </div>
    </div>
  );
};

// Hooks
import { usePageTitle } from "@/hooks/usePageTitle";

import { useSelector, useDispatch } from "react-redux";
import type { RootState } from "@/redux/store";
import { removeFromWishlist } from "@/redux/slices/wishlistSlice";
import { useGetProductsQuery } from "@/redux/services/productApi";
import { formatPrice, getMaxQuantity } from "@/utils";
import { EmptyState, ProductImage } from "@/components/shared";
import { useAddToCart } from "@/hooks/useAddToCart";
import { Trash2, ShoppingCart, HeartOff, ArrowRight } from "lucide-react";
import { Link } from "react-router";
import type { Product } from "@/types";

export const WishlistPage = () => {
  usePageTitle("İstək siyahısı");

  const savedItems = useSelector((state: RootState) => state.wishlist.items);

  const { data: products = [] } = useGetProductsQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });

  // The saved copies can have an old price or stock.
  const wishlistItems = savedItems.map(
    (item) => products.find((product) => product._id === item._id) ?? item,
  );

  const addToCart = useAddToCart();
  const dispatch = useDispatch();

  const handleMoveToCart = (product: Product) => {
    if (addToCart(product, { message: "Məhsul səbətə köçürüldü!" })) {
      dispatch(removeFromWishlist(product._id));
    }
  };

  if (wishlistItems.length === 0) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <EmptyState
          icon={<HeartOff size={64} />}
          title="İstək siyahınız boşdur"
          text="Bəyəndiyiniz məhsulları bura əlavə edə bilərsiniz."
        >
          <Link
            to="/"
            className="inline-block bg-primary text-white px-8 py-3 rounded-xl hover:bg-primary-dark transition-colors"
          >
            Alış-verişə başla
          </Link>
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-slate-900 mb-8 flex items-center gap-3">
          İstək Siyahısı{" "}
          <span className="text-primary text-lg">
            ({wishlistItems.length})
          </span>
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {wishlistItems.map((item) => (
            <div
              key={item._id}
              className="group relative isolate bg-white border border-gray-100 rounded-4xl overflow-hidden hover:shadow-2xl hover:shadow-blue-100 transition-all duration-500"
            >
              <div className="aspect-square bg-gray-50 p-8 flex items-center justify-center relative overflow-hidden">
                <ProductImage
                  src={item.images?.[0]}
                  alt={item.title}
                  iconSize={48}
                  loading="lazy"
                  className="max-h-full object-contain group-hover:scale-110 transition-transform duration-500"
                />
                <button
                  onClick={() => dispatch(removeFromWishlist(item._id))}
                  aria-label={`${item.title}: siyahıdan sil`}
                  className="absolute top-4 right-4 z-30 size-11 flex items-center justify-center bg-white/80 backdrop-blur-md text-red-600 rounded-2xl transition-all hover:bg-red-600 hover:text-white shadow-sm"
                >
                  <Trash2 size={18} />
                </button>
              </div>

              <div className="p-6 space-y-4">
                <div>
                  {/* The link covers the whole card; the buttons lie above it. */}
                  <h3 className="font-bold text-slate-900 line-clamp-1 group-hover:text-primary transition-colors">
                    <Link
                      to={`/product/${item._id}`}
                      className="after:absolute after:inset-0 after:z-20"
                    >
                      {item.title}
                    </Link>
                  </h3>
                  <div className="flex gap-4 items-center">
                    <p className="text-2xl font-bold text-slate-900 mt-2">
                      {formatPrice(item.discountedPrice || item.price)} AZN
                    </p>
                    {item?.discountedPrice && (
                      <span className="text-sm text-gray-500 line-through pt-2">
                        {formatPrice(item.price)} AZN
                      </span>
                    )}
                  </div>
                </div>

                <div className="relative z-30 flex gap-2">
                  <button
                    onClick={() => handleMoveToCart(item)}
                    disabled={getMaxQuantity(item) === 0}
                    className="flex-1 bg-slate-900 text-white py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 enabled:hover:bg-primary transition-all disabled:bg-gray-200 disabled:text-gray-600 disabled:cursor-not-allowed"
                  >
                    <ShoppingCart size={16} />{" "}
                    {getMaxQuantity(item) === 0 ? "Stokda yoxdur" : "Səbətə at"}
                  </button>
                  <Link
                    to={`/product/${item._id}`}
                    aria-label={`${item.title}: ətraflı`}
                    className="p-3 bg-gray-100 text-slate-600 rounded-xl hover:bg-gray-200 transition-all"
                  >
                    <ArrowRight size={20} />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

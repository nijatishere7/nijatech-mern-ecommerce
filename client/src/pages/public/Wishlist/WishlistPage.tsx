// Hooks
import { usePageTitle } from "@/hooks/usePageTitle";

import { useSelector, useDispatch } from "react-redux";
import type { RootState } from "@/redux/store";
import { removeFromWishlist } from "@/redux/slices/wishlistSlice";
import { useGetProductsQuery } from "@/redux/services/productApi";
import { EmptyState, ProductCard } from "@/components/shared";
import { useAddToCart } from "@/hooks/useAddToCart";
import { HeartOff } from "lucide-react";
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
    const isAdded = addToCart(product, { message: "Məhsul səbətə köçürüldü!" });
    if (isAdded) dispatch(removeFromWishlist(product._id));
    return isAdded;
  };

  if (wishlistItems.length === 0) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <h1 className="sr-only">İstək siyahısı</h1>
        <EmptyState
          icon={<HeartOff size={64} />}
          title="İstək siyahınız boşdur"
          text="Bəyəndiyiniz məhsulları bura əlavə edə bilərsiniz."
        >
          <Link
            to="/"
            className="btn-primary"
          >
            Alış-verişə başla
          </Link>
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-6 lg:pt-10 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="mb-5 lg:mb-7 text-4xl sm:text-5xl lg:text-6xl font-medium tracking-tighter leading-none text-ink">
          İstək Siyahısı{" "}
          <span className="text-muted">
            ({wishlistItems.length})
          </span>
        </h1>

        <div className="rooms grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-x-5 sm:gap-y-6">
          {wishlistItems.map((item) => (
            <ProductCard
              key={item._id}
              product={item}
              onAddToCart={handleMoveToCart}
              isCompact
            />
          ))}
        </div>
      </div>
    </div>
  );
};

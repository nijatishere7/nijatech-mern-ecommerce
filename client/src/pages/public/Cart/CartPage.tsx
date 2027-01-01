// Hooks
import { usePageTitle } from "@/hooks/usePageTitle";

// React Rourter
import { Link, useNavigate } from "react-router";

// Icons
import { Trash2, Plus, Minus, ShoppingBag } from "lucide-react";

// Redux
import {
  addToCart,
  removeFromCart,
  increaseQuantity,
  decreaseQuantity,
} from "@/redux/slices/cartSlice";

import { useSelector, useDispatch } from "react-redux";
import type { RootState } from "@/redux/store";

// Components
import {
  EmptyState,
  ProductCard,
  ProductImage,
  ProductSkeletons,
} from "@/components/shared";

// RTX Query
import { useGetProductsQuery } from "@/redux/services/productApi";

// Toast
import toast from "react-hot-toast";

// Utils
import {
  MAX_QUANTITY,
  formatPrice,
  getCartTotals,
  getMaxQuantity,
} from "@/utils";

// Types
import type { CartItem } from "@/types";

export const CartPage = () => {
  usePageTitle("Səbət");

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const cartItems = useSelector((state: RootState) => state.cart.items);

  const { data: products = [], isLoading } = useGetProductsQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });

  const { isAuthenticated } = useSelector((state: RootState) => state.auth);

  const handleCheckout = () => {
    if (isAuthenticated) {
      navigate("/checkout");
    } else {
      toast.error("Sifarişi tamamlamaq üçün giriş etməlisiniz!");
      navigate("/auth", { state: { from: "/checkout" } });
    }
  };

  const handleRemove = (item: CartItem) => {
    dispatch(removeFromCart(item._id));

    toast.success(
      ({ id }) => (
        <span className="flex items-center gap-4">
          Məhsul silindi
          <button
            onClick={() => {
              dispatch(addToCart(item));
              toast.dismiss(id);
            }}
            className="py-2 font-bold text-primary hover:underline"
          >
            Geri qaytar
          </button>
        </span>
      ),
      { duration: 6000 },
    );
  };

  const { subtotal, shipping, total } = getCartTotals(cartItems);

  // The saved cart doesn't know today's stock, so it comes from the catalog.
  const getItemLimit = (item: CartItem) =>
    getMaxQuantity({ stock: products.find((p) => p._id === item._id)?.stock });

  const getLimitText = (max: number) => {
    if (max === 0) return "Stokda yoxdur";
    if (max < MAX_QUANTITY) return `Anbarda ${max} ədəd qalıb`;
    return `Ən çoxu ${max} ədəd sifariş etmək olar`;
  };

  const isOverLimit = cartItems.some(
    (item) => item.quantity > getItemLimit(item),
  );

  const recommendations = products
    .filter((p) => !cartItems.find((item) => item._id === p._id))
    .slice(0, 4);

  return (
    <div className="min-h-screen pt-6 lg:pt-10 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {cartItems.length > 0 ? (
          <>
            <h1 className="mb-5 lg:mb-7 text-4xl sm:text-5xl lg:text-6xl font-medium tracking-tighter leading-none text-ink">
              Səbətim{" "}
              <span className="text-muted">
                ({cartItems.length})
              </span>
            </h1>

            <div className="grid lg:grid-cols-[1fr_20rem] xl:grid-cols-[1fr_22rem] items-start gap-3 lg:gap-5">
              <div className="rooms min-w-0 grid gap-2.5 lg:gap-3.5">
                {cartItems.map((item) => (
                  <div
                    key={item._id}
                    className="bg-white p-3 sm:p-4 xl:pr-6 rounded-2xl grid grid-cols-[6.5rem_1fr_auto] sm:grid-cols-[9.25rem_1fr_auto] xl:grid-cols-[9.25rem_1fr_auto_minmax(7.5rem,auto)_auto] items-center gap-x-3.5 sm:gap-x-5 gap-y-2"
                  >
                    {/* The title is the same link, so keyboards skip this one. */}
                    <Link
                      to={`/product/${item._id}`}
                      tabIndex={-1}
                      aria-hidden
                      className="room tile-arch row-span-2 xl:row-span-1 h-31 sm:h-37 px-2.5 sm:px-3.5 pb-3.5"
                    >
                      <ProductImage
                        src={item.image}
                        alt={item.title}
                        iconSize={32}
                        className="relative z-10 w-full h-16 sm:h-21 object-contain object-bottom"
                      />
                    </Link>

                    <div className="min-w-0">
                      <h3 className="font-semibold text-ink sm:text-xl leading-tight tracking-tight wrap-break-word">
                        <Link
                          to={`/product/${item._id}`}
                          className="hover:text-primary transition-colors"
                        >
                          {item.title}
                        </Link>
                      </h3>
                      {item.quantity >= getItemLimit(item) && (
                        <p
                          className={`mt-1.5 text-sm font-semibold ${
                            item.quantity > getItemLimit(item)
                              ? "text-red-700"
                              : "text-muted"
                          }`}
                        >
                          {getLimitText(getItemLimit(item))}
                        </p>
                      )}
                    </div>

                    {/* One row under the title; on wide screens two cells of the grid. */}
                    <div className="col-start-2 col-span-2 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 xl:contents">
                      <div className="flex items-center bg-page rounded-xl">
                        <button
                          onClick={() => dispatch(decreaseQuantity(item._id))}
                          aria-label={`${item.title}: sayı azalt`}
                          className="size-11 flex items-center justify-center hover:text-primary"
                        >
                          <Minus size={16} />
                        </button>
                        <span
                          aria-live="polite"
                          className="w-7 text-center font-semibold"
                        >
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => dispatch(increaseQuantity(item._id))}
                          disabled={item.quantity >= getItemLimit(item)}
                          aria-label={`${item.title}: sayı artır`}
                          className="size-11 flex items-center justify-center enabled:hover:text-primary disabled:text-muted/50 disabled:cursor-not-allowed"
                        >
                          <Plus size={16} />
                        </button>
                      </div>
                      <p className="text-right font-semibold text-ink text-lg sm:text-2xl tracking-tighter whitespace-nowrap">
                        {formatPrice(item.price * item.quantity)} AZN
                      </p>
                    </div>

                    <button
                      onClick={() => handleRemove(item)}
                      aria-label={`${item.title}: səbətdən sil`}
                      className="col-start-3 row-start-1 xl:col-start-5 max-xl:self-start size-11 flex items-center justify-center rounded-full bg-page text-muted hover:text-red-700 transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))}
              </div>

              <div className="wall rounded-panel p-6 lg:p-8 text-ink lg:sticky lg:top-24">
                <h2 className="mb-5 text-2xl lg:text-3xl font-medium tracking-tighter">
                  Sifariş xülasəsi
                </h2>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span>Cəmi:</span>
                    <span className="font-semibold">
                      {formatPrice(subtotal)} AZN
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Çatdırılma:</span>
                    <span className="font-semibold">
                      {shipping === 0 ? "Pulsuz" : `${shipping} AZN`}
                    </span>
                  </div>
                  <div className="border-t border-ink/20 pt-4 flex flex-wrap items-baseline justify-between font-semibold">
                    <span className="sm:text-lg">Ümumi məbləğ:</span>
                    <span className="text-3xl tracking-tighter whitespace-nowrap">
                      {formatPrice(total)} AZN
                    </span>
                  </div>
                  <button
                    onClick={handleCheckout}
                    disabled={isLoading || isOverLimit}
                    className="btn-primary w-full min-h-13"
                  >
                    Sifarişi Tamamla
                  </button>
                </div>
              </div>
            </div>
          </>
        ) : (
          <>
            <h1 className="sr-only">Səbətim</h1>
            <div className="bg-white rounded-panel">
              <EmptyState
                icon={<ShoppingBag size={64} />}
                title="Səbətiniz hazırda boşdur"
              >
                <Link
                  to="/products"
                  className="btn-primary"
                >
                  Alış-verişə başla
                </Link>
              </EmptyState>
            </div>
          </>
        )}

        <div className="mt-14 lg:mt-20">
          <div className="flex flex-wrap items-center justify-between gap-x-4 mb-5 lg:mb-7">
            <h2 className="text-3xl lg:text-5xl font-medium tracking-tighter text-ink">
              Sizin üçün tövsiyə olunur
            </h2>
            <Link
              to="/products"
              className="py-2.5 text-primary font-semibold hover:underline"
            >
              Hamısına bax
            </Link>
          </div>
          <div className="rooms grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5 sm:gap-x-5 sm:gap-y-6">
            {isLoading && <ProductSkeletons count={4} />}
            {recommendations.map((product) => (
              <ProductCard key={product._id} product={product} isCompact />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

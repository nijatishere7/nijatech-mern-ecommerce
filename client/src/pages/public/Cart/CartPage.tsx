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
    <div className="min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {cartItems.length > 0 ? (
          <>
            <h1 className="text-3xl font-bold text-ink mb-8 flex items-center gap-3">
              Səbətim{" "}
              <span className="text-muted text-lg font-normal">
                ({cartItems.length})
              </span>
            </h1>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-4">
                {cartItems.map((item) => (
                  <div
                    key={item._id}
                    className="bg-white p-4 sm:p-6 rounded-2xl border border-line grid grid-cols-[4rem_1fr_auto] sm:grid-cols-[6rem_1fr_9rem_auto] items-center gap-x-4 gap-y-3"
                  >
                    {/* The title is the same link, so keyboards skip this one. */}
                    <Link
                      to={`/product/${item._id}`}
                      tabIndex={-1}
                      aria-hidden
                      className="size-16 sm:size-24 overflow-hidden sm:row-span-2"
                    >
                      <ProductImage
                        src={item.image}
                        alt={item.title}
                        className="w-full h-full object-contain"
                      />
                    </Link>

                    <div className="min-w-0 sm:self-end">
                      <h3 className="font-semibold text-ink sm:text-lg wrap-break-word">
                        <Link
                          to={`/product/${item._id}`}
                          className="hover:text-primary transition-colors"
                        >
                          {item.title}
                        </Link>
                      </h3>
                      {item.quantity >= getItemLimit(item) && (
                        <p
                          className={`mt-1 text-sm font-semibold ${
                            item.quantity > getItemLimit(item)
                              ? "text-red-600"
                              : "text-muted"
                          }`}
                        >
                          {getLimitText(getItemLimit(item))}
                        </p>
                      )}
                    </div>

                    {/* One row on phones; on wider screens two cells of the grid. */}
                    <div className="max-sm:col-span-full max-sm:flex items-center justify-between sm:contents">
                      <div className="flex w-fit items-center border border-line rounded-lg sm:col-start-2 sm:row-start-2 sm:self-start">
                        <button
                          onClick={() => dispatch(decreaseQuantity(item._id))}
                          aria-label={`${item.title}: sayı azalt`}
                          className="size-11 flex items-center justify-center hover:text-primary"
                        >
                          <Minus size={16} />
                        </button>
                        <span
                          aria-live="polite"
                          className="w-8 sm:w-10 text-center font-bold"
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
                      <p className="text-right font-bold text-ink text-xl whitespace-nowrap sm:col-start-3 sm:row-start-1 sm:row-span-2">
                        {formatPrice(item.price * item.quantity)} AZN
                      </p>
                    </div>

                    <button
                      onClick={() => handleRemove(item)}
                      aria-label={`${item.title}: səbətdən sil`}
                      className="col-start-3 row-start-1 sm:col-start-4 sm:row-span-2 size-11 flex items-center justify-center text-muted hover:text-red-600 transition-colors"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                ))}
              </div>

              <div className="lg:col-span-1">
                <div className="bg-white p-6 rounded-2xl border border-line sticky top-24">
                  <h2 className="text-xl font-bold text-ink mb-6">
                    Sifariş xülasəsi
                  </h2>
                  <div className="space-y-4">
                    <div className="flex justify-between">
                      <span>Cəmi:</span>
                      <span className="font-bold">{formatPrice(subtotal)} AZN</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Çatdırılma:</span>
                      <span className="text-green-700 font-bold">
                        {shipping === 0 ? "Pulsuz" : `${shipping} AZN`}
                      </span>
                    </div>
                    <div className="border-t border-line pt-4 flex justify-between text-2xl font-bold">
                      <span>Toplam:</span>
                      <span>{formatPrice(total)} AZN</span>
                    </div>
                    <button
                      onClick={handleCheckout}
                      disabled={isLoading || isOverLimit}
                      className="btn-primary w-full mt-4"
                    >
                      Sifarişi Tamamla
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </>
        ) : (
          <>
            <h1 className="sr-only">Səbətim</h1>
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
          </>
        )}

        <div className="mt-24">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-ink">
              Sizin üçün tövsiyə olunur
            </h2>
            <Link
              to="/products"
              className="text-primary-dark font-semibold hover:underline"
            >
              Hamısına bax
            </Link>
          </div>
          <div className="rooms staggered grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-x-5 sm:gap-y-6">
            {isLoading && <ProductSkeletons count={4} />}
            {recommendations.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// Hooks
import { usePageTitle } from "@/hooks/usePageTitle";

// React Rourter
import { Link, useNavigate } from "react-router";

// Swal
import Swal from "sweetalert2";

// Icons
import { Trash2, Plus, Minus, ShoppingBag } from "lucide-react";

// Redux
import {
  removeFromCart,
  increaseQuantity,
  decreaseQuantity,
} from "@/redux/slices/cartSlice";

import { useSelector, useDispatch } from "react-redux";
import type { RootState } from "@/redux/store";

// Components
import {
  EmptyState,
  Loading,
  ProductCard2,
  ProductImage,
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

  const handleRemove = (id: string, title: string) => {
    Swal.fire({
      title: "Əminsiniz?",
      text: `${title} səbətdən silinəcək!`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#155dfc",
      cancelButtonColor: "#dc2626",
      confirmButtonText: "Bəli, sil!",
      cancelButtonText: "Ləğv et",
      background: "#ffffff",
    }).then((result) => {
      if (result.isConfirmed) {
        dispatch(removeFromCart(id));
        toast.error("Məhsul silindi");
      }
    });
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

  if (isLoading) return <Loading />;

  return (
    <div className="bg-gray-50 min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {cartItems.length > 0 ? (
          <>
            <h1 className="text-3xl font-bold text-slate-900 mb-8 flex items-center gap-3">
              Səbətim{" "}
              <span className="text-gray-500 text-lg font-normal">
                ({cartItems.length})
              </span>
            </h1>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-4">
                {cartItems.map((item) => (
                  <div
                    key={item._id}
                    className="bg-white p-4 sm:p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-wrap sm:flex-nowrap items-center gap-4 sm:gap-6"
                  >
                    {/* The title is the same link, so keyboards skip this one. */}
                    <Link
                      to={`/product/${item._id}`}
                      tabIndex={-1}
                      aria-hidden
                      className="size-16 sm:size-24 bg-gray-50 rounded-xl overflow-hidden shrink-0"
                    >
                      <ProductImage
                        src={item.image}
                        alt={item.title}
                        className="w-full h-full object-contain"
                      />
                    </Link>

                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-slate-900 text-lg">
                        <Link
                          to={`/product/${item._id}`}
                          className="hover:text-primary transition-colors"
                        >
                          {item.title}
                        </Link>
                      </h3>
                      <div className="mt-4 flex items-center justify-between">
                        <div className="flex items-center border border-gray-200 rounded-lg">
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
                            className="size-11 flex items-center justify-center enabled:hover:text-primary disabled:text-gray-300 disabled:cursor-not-allowed"
                          >
                            <Plus size={16} />
                          </button>
                        </div>
                        <button
                          onClick={() => handleRemove(item._id, item.title)}
                          aria-label={`${item.title}: səbətdən sil`}
                          className="size-11 flex items-center justify-center text-gray-500 hover:text-red-600 transition-colors"
                        >
                          <Trash2 size={20} />
                        </button>
                      </div>
                      {item.quantity >= getItemLimit(item) && (
                        <p
                          className={`mt-2 text-sm font-semibold ${
                            item.quantity > getItemLimit(item)
                              ? "text-red-600"
                              : "text-gray-500"
                          }`}
                        >
                          {getLimitText(getItemLimit(item))}
                        </p>
                      )}
                    </div>

                    <div className="text-right max-sm:w-full">
                      <p className="font-bold text-slate-900 text-xl">
                        {formatPrice(item.price * item.quantity)} AZN
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="lg:col-span-1">
                <div className="bg-white p-6 rounded-3xl shadow-lg sticky top-32">
                  <h2 className="text-xl font-bold text-slate-900 mb-6">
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
                    <div className="border-t pt-4 flex justify-between text-2xl font-bold">
                      <span>Toplam:</span>
                      <span>{formatPrice(total)} AZN</span>
                    </div>
                    <button
                      onClick={handleCheckout}
                      disabled={isOverLimit}
                      className="w-full bg-primary text-white py-3 rounded-2xl font-bold mt-4 enabled:hover:bg-primary-dark transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      Sifarişi Tamamla
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </>
        ) : (
          <EmptyState
            icon={<ShoppingBag size={64} />}
            title="Səbətiniz hazırda boşdur"
          >
            <Link
              to="/products"
              className="inline-block bg-primary text-white px-8 py-3 rounded-xl hover:bg-primary-dark transition-colors"
            >
              Alış-verişə başla
            </Link>
          </EmptyState>
        )}

        <div className="mt-24">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-slate-900">
              Sizin üçün tövsiyə olunur
            </h2>
            <Link
              to="/products"
              className="text-primary font-semibold hover:underline"
            >
              Hamısına bax
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {recommendations.map((product) => (
              <ProductCard2 key={product._id} product={product} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// Redux
import { clearCart } from "@/redux/slices/cartSlice";
import { useSelector, useDispatch } from "react-redux";
import type { RootState } from "@/redux/store";

// React Router
import { Link, Navigate, useNavigate } from "react-router";

// Hooks
import { usePageTitle } from "@/hooks/usePageTitle";
import { useFormErrors } from "@/hooks/useFormErrors";
import { useState, useRef, type SubmitEvent } from "react";

// Icons
import {
  ChevronLeft,
  Truck,
  ShieldCheck,
} from "lucide-react";

// Toast
import toast from "react-hot-toast";

// Axios
import { isAxiosError } from "axios";
import API from "@/api/axios";

// Components
import { FieldNote, ProductImage } from "@/components/shared";

// Utils
import {
  formatPrice,
  getAddressError,
  getCartTotals,
  getErrorMessage,
  getPhoneError,
} from "@/utils";
import { confirmAction } from "@/utils/confirm";

// Types
import type { Order, User } from "@/types";

export const CheckoutPage = () => {
  usePageTitle("Sifarişin rəsmiləşdirilməsi");

  const auth = useSelector((state: RootState) => state.auth);

  const userInfo: User | null = JSON.parse(
    localStorage.getItem("userInfo") ?? "null",
  );

  const [formData, setFormData] = useState({
    fullName: userInfo?.name || "",
    phone: userInfo?.phone || "",
    address: userInfo?.address || "",
  });

  const navigate = useNavigate();

  const dispatch = useDispatch();

  const cartItems = useSelector((state: RootState) => state.cart.items);

  const { subtotal, shipping, total } = getCartTotals(cartItems);

  const [submitting, setSubmitting] = useState(false);

  const { errors, check, formProps, getFieldProps } = useFormErrors();

  const [refusal, setRefusal] = useState<{
    message: string;
    product?: string; // the one that can't be ordered
    isAboutCart?: boolean;
  } | null>(null);

  const lastAttempt = useRef<{ content: string; key: string } | null>(null);

  // A retry of the same order keeps its key, so the API stores it only once.
  const getCheckoutKey = (orderData: object) => {
    const content = JSON.stringify(orderData);
    if (lastAttempt.current?.content !== content) {
      lastAttempt.current = { content, key: crypto.randomUUID() };
    }
    return lastAttempt.current.key;
  };

  const handleOrderSubmit = async (e: SubmitEvent) => {
    e.preventDefault();

    setRefusal(null);

    const isCorrect = check({
      "checkout-name": !formData.fullName.trim() && "Ad və soyadı daxil edin",
      "checkout-phone": getPhoneError(formData.phone),
      "checkout-address": getAddressError(formData.address),
    });
    if (!isCorrect) return;

    const isConfirmed = await confirmAction({
      title: "Sifariş rəsmiləşdirilsin?",
      text: `Ümumi məbləğ: ${formatPrice(total)} AZN`,
      confirmText: "Bəli, sifariş et",
      cancelText: "Geri",
    });
    if (!isConfirmed) return;

    setSubmitting(true);
    try {
      const orderData = {
        orderItems: cartItems.map((item) => ({
          name: item.title,
          qty: item.quantity,
          image: item.image,
          price: item.price,
          product: item._id,
        })),
        totalPrice: total,
        recipientName: formData.fullName,
        shippingAddress: formData.address,
        phone: formData.phone,
      };

      const { data } = await API.post<Order>("/orders", {
        ...orderData,
        checkoutKey: getCheckoutKey(orderData),
      });
      dispatch(clearCart());
      toast.success("Sifarişiniz uğurla qəbul edildi!");
      navigate("/order-success", { state: { orderId: data._id } });
    } catch (error) {
      const response = isAxiosError(error) ? error.response : undefined;
      setRefusal({
        message:
          getErrorMessage(error) || "Sifariş göndərilmədi. Yenidən cəhd edin.",
        product: response?.data?.product,
        // 409: the stock or a price changed.
        isAboutCart: response?.status === 409 || !!response?.data?.product,
      });
      setSubmitting(false);
    }
  };

  if (!auth.isAuthenticated) {
    return <Navigate to="/auth" replace state={{ from: "/checkout" }} />;
  }
  // A placed order also empties the cart, just before the success page opens.
  if (cartItems.length === 0 && !submitting) {
    return <Navigate to="/cart" replace />;
  }

  return (
    <div className="sm:pt-2 lg:pt-4 pb-10 sm:pb-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="sr-only">Sifarişin rəsmiləşdirilməsi</h1>
        <button
          onClick={() => navigate("/cart")}
          className="py-2.5 flex items-center gap-2 text-muted hover:text-primary transition-colors max-sm:-mt-2 mb-1 sm:mb-4 group"
        >
          <ChevronLeft
            size={20}
            className="group-hover:-translate-x-1 transition-transform"
          />
          <span>Səbətə qayıt</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 lg:gap-5">
          <div className="lg:col-span-8 space-y-3 lg:space-y-5">
            <section className="bg-white p-5 sm:p-8 rounded-panel">
              <div className="mb-4 sm:mb-6">
                <h2 className="text-2xl lg:text-3xl font-medium tracking-tighter text-ink">
                  Çatdırılma Məlumatları
                </h2>
              </div>

              <form
                id="checkout-form"
                onSubmit={handleOrderSubmit}
                {...formProps}
                className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-6 max-sm:[&_input]:mb-0"
              >
                <div className="space-y-1.5 sm:space-y-2">
                  <label
                    htmlFor="checkout-name"
                    className="block text-sm font-semibold text-ink"
                  >
                    Ad və Soyad
                  </label>
                  <input
                    {...getFieldProps("checkout-name")}
                    type="text"
                    autoComplete="name"
                    value={formData.fullName}
                    onChange={(e) =>
                      setFormData({ ...formData, fullName: e.target.value })
                    }
                    className="w-full px-4.5 py-3 rounded-xl border border-line focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all aria-invalid:border-red-500"
                  />
                  <FieldNote
                    id="checkout-name"
                    error={errors["checkout-name"]}
                  />
                </div>
                <div className="space-y-1.5 sm:space-y-2">
                  <label
                    htmlFor="checkout-phone"
                    className="block text-sm font-semibold text-ink"
                  >
                    Mobil nömrə
                  </label>
                  <input
                    {...getFieldProps("checkout-phone")}
                    type="tel"
                    autoComplete="tel"
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    className="w-full px-4.5 py-3 rounded-xl border border-line focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all aria-invalid:border-red-500"
                  />
                  <FieldNote
                    id="checkout-phone"
                    error={errors["checkout-phone"]}
                  />
                </div>
                <div className="md:col-span-2 space-y-1.5 sm:space-y-2">
                  <label
                    htmlFor="checkout-address"
                    className="block text-sm font-semibold text-ink"
                  >
                    Tam ünvan
                  </label>
                  <textarea
                    {...getFieldProps("checkout-address")}
                    autoComplete="street-address"
                    rows={3}
                    placeholder="Məs: Bakı ş., Nəsimi ray., 28 May küç. bina 14, mənzil 5"
                    value={formData.address}
                    onChange={(e) =>
                      setFormData({ ...formData, address: e.target.value })
                    }
                    className="w-full max-sm:block max-sm:h-18.5 px-4 max-sm:px-4.5 py-3 rounded-xl placeholder:font-medium border border-line focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all aria-invalid:border-red-500 resize-none"
                  ></textarea>
                  <FieldNote
                    id="checkout-address"
                    error={errors["checkout-address"]}
                  />
                </div>
              </form>
            </section>

            <section className="bg-white p-5 sm:p-8 rounded-panel">
              <div className="mb-4 sm:mb-6">
                <h2 className="text-2xl lg:text-3xl font-medium tracking-tighter text-ink">
                  Ödəniş Metodu
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-4">
                <label className="relative flex items-center p-4 border-2 border-primary rounded-xl cursor-pointer transition-all">
                  <input
                    type="radio"
                    name="payment"
                    className="w-5 h-5 accent-primary"
                    defaultChecked
                  />
                  <div className="ml-4">
                    <p className="font-semibold text-ink">Qapıda Ödəniş</p>
                    <p className="text-xs text-muted">
                      Kuryerə nağd və ya kartla
                    </p>
                  </div>
                  <Truck className="ml-auto text-muted/50" />
                </label>

                <label className="relative flex items-center p-4 border-2 border-line bg-page rounded-xl cursor-not-allowed">
                  <input
                    type="radio"
                    name="payment"
                    className="w-5 h-5"
                    disabled
                    aria-describedby="online-card-note"
                  />
                  <div className="ml-4">
                    <p className="font-semibold text-muted">Onlayn Kart ilə</p>
                    <p className="text-xs text-muted">Visa, Mastercard</p>
                  </div>
                  <span className="ml-auto bg-amber-100 text-amber-800 text-xs font-semibold px-3 py-1 rounded-full">
                    Tezliklə
                  </span>
                </label>
              </div>

              <p id="online-card-note" className="mt-3 sm:mt-4 text-sm text-muted">
                Onlayn kart ödənişi hələ aktiv deyil. Hazırda yalnız sifarişi
                təhvil alanda nağd və ya kartla ödəyə bilərsiniz.
              </p>
            </section>
          </div>

          <div className="lg:col-span-4">
            <div className="bg-white p-5 sm:p-8 rounded-panel sticky top-28">
              <h3 className="text-2xl lg:text-3xl font-medium tracking-tighter text-ink mb-4 sm:mb-6 sm:text-center">
                Sifariş Xülasəsi
              </h3>

              <ul className="max-h-60 overflow-y-auto mb-4 sm:mb-6 sm:pr-2 custom-scrollbar">
                {cartItems.map((item) => (
                  <li key={item._id} className="flex items-center gap-3 sm:gap-4 mb-3 sm:mb-4 max-sm:last:mb-0">
                    <div className="w-14 h-14 sm:w-16 sm:h-16 bg-page rounded-xl overflow-hidden shrink-0">
                      <ProductImage
                        src={item.image}
                        alt=""
                        className="w-full h-full p-1.5 object-contain"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-ink wrap-break-word">
                        {item.title}
                      </p>
                      <p className="text-xs text-muted">
                        {item.quantity} x {formatPrice(item.price)} AZN
                      </p>
                      {refusal?.product === item._id && (
                        <p className="mt-1 text-xs font-semibold text-red-700">
                          Bu məhsulu sifariş etmək olmur
                        </p>
                      )}
                    </div>
                    <p className="font-semibold text-ink text-sm whitespace-nowrap">
                      {formatPrice(item.price * item.quantity)} AZN
                    </p>
                  </li>
                ))}
              </ul>

              <div className="space-y-2 sm:space-y-3 pt-4 sm:pt-6 max-sm:text-sm border-t border-line">
                <div className="flex justify-between text-muted">
                  <span>Məhsullar:</span>
                  <span className="font-semibold">{formatPrice(subtotal)} AZN</span>
                </div>
                <div className="flex justify-between text-muted">
                  <span>Çatdırılma:</span>
                  <span className="font-semibold text-green-700">
                    {shipping === 0 ? "Pulsuz" : `${shipping} AZN`}
                  </span>
                </div>
                <div className="flex justify-between flex-wrap items-baseline text-xl sm:text-2xl font-semibold tracking-tight text-ink pt-1 sm:pt-3">
                  <span>Ümumi məbləğ:</span>
                  <span>{formatPrice(total)} AZN</span>
                </div>
              </div>

              {refusal && (
                <div
                  role="alert"
                  className="mt-4 sm:mt-6 px-4 py-3 rounded-xl bg-red-50 text-sm font-medium text-red-700"
                >
                  {refusal.message}
                  {refusal.isAboutCart && (
                    <Link
                      to="/cart"
                      className="mt-2 block font-semibold underline"
                    >
                      Səbəti dəyiş
                    </Link>
                  )}
                </div>
              )}

              <button
                type="submit"
                form="checkout-form"
                disabled={submitting}
                className="btn-primary w-full sm:text-lg mt-5 sm:mt-8"
              >
                {submitting ? "Göndərilir..." : "Sifarişi Təsdiqlə"}
              </button>

              <div className="mt-3.5 sm:mt-6 flex items-center justify-center gap-2 text-muted">
                <ShieldCheck size={18} className="text-green-700" />
                <span className="text-xs">256-bit SSL ilə qorunur</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

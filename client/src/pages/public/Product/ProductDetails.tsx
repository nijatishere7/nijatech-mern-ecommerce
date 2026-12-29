// Hooks
import { usePageTitle } from "@/hooks/usePageTitle";
import { useState, type MouseEvent } from "react";

// React Router
import { Link, useParams, useNavigate } from "react-router";

// Icons
import {
  ShoppingCart,
  ShieldCheck,
  Truck,
  RefreshCcw,
  ChevronLeft,
  Minus,
  Plus,
  Heart,
  PackageX,
} from "lucide-react";

// Redux
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "@/redux/store";
import { toggleWishlist } from "@/redux/slices/wishlistSlice";

// Toast
import toast from "react-hot-toast";

// Utils
import {
  CATEGORY_LABELS,
  DELIVERY_TIME,
  FREE_SHIPPING_OVER,
  MAX_QUANTITY,
  SHIPPING_FEE,
  formatPrice,
  getMaxQuantity,
  hasBigDiscount,
} from "@/utils";
import { useAddToCart } from "@/hooks/useAddToCart";

// Components
import {
  EmptyState,
  ErrorMessage,
  Loading,
  ProductImage,
} from "@/components/shared";

// RTK Query
import { useGetProductByIdQuery } from "@/redux/services/productApi";

export const ProductDetails = () => {
  const { id } = useParams();

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const addToCart = useAddToCart();

  const {
    data: product,
    isLoading,
    error,
    refetch,
  } = useGetProductByIdQuery(id!, {
    refetchOnMountOrArgChange: true,
  });

  // The API answers 400 when the address holds no valid product id.
  const isNotFound =
    !!error &&
    "status" in error &&
    (error.status === 404 || error.status === 400);

  usePageTitle(isNotFound ? "Məhsul tapılmadı" : product?.title);

  const isWishlisted = useSelector((state: RootState) =>
    state.wishlist.items.some((item) => item._id === id),
  );

  const [quantity, setQuantity] = useState(1);

  const [activeImage, setActiveImage] = useState(0);

  const handleWishlist = (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch(toggleWishlist(product!));

    if (!isWishlisted) {
      toast.success("İstək siyahısına əlavə edildi", {
        style: {
          borderRadius: "6px",
          background: "#15803d",
          color: "#fff",
          padding: "12px",
        },
        iconTheme: {
          primary: "#fff",
          secondary: "#15803d",
        },
      });
    }
  };

  if (isLoading)
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loading text="Məhsul yüklənir..." />
      </div>
    );

  if (isNotFound)
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <EmptyState
          icon={<PackageX size={64} />}
          title="Məhsul tapılmadı"
          text="Bu məhsul satışdan çıxarılıb və ya ünvanı yanlışdır."
        >
          <Link
            to="/products"
            className="btn-primary"
          >
            Məhsullara bax
          </Link>
        </EmptyState>
      </div>
    );

  if (error || !product)
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <ErrorMessage
          text="Məhsulu yükləmək mümkün olmadı."
          onRetry={refetch}
        />
      </div>
    );

  const maxQuantity = getMaxQuantity(product);
  const categoryName = CATEGORY_LABELS[product.category] ?? product.category;

  const price = product.discountedPrice || product.price;

  const specs = [
    { label: "Brend", value: product.brand },
    { label: "Prosessor", value: product.processor },
    { label: "RAM", value: product.ram },
    { label: "Yaddaş", value: product.memory },
    { label: "Ekran", value: product.screen },
    { label: "Video kart (VRAM)", value: product.vram },
    { label: "Çəki", value: product.weight && `${product.weight} kq` },
    { label: "Kateqoriya", value: categoryName },
  ].filter(({ value }) => value);

  const facts = [
    {
      Icon: Truck,
      title:
        price > FREE_SHIPPING_OVER
          ? "Pulsuz çatdırılma"
          : `Çatdırılma ${SHIPPING_FEE} AZN, ${FREE_SHIPPING_OVER} AZN-dən yuxarı pulsuz`,
      text: DELIVERY_TIME,
    },
    {
      Icon: ShieldCheck,
      title: "12–24 ay rəsmi zəmanət",
      text: "Zəmanət talonu məhsulla birlikdə verilir",
    },
    {
      Icon: RefreshCcw,
      title: "14 gün ərzində qaytarma",
      text: "Məhsul və qablaşdırması zədələnməyibsə",
    },
  ];

  const cartButton = (
    <button
      onClick={() => addToCart(product, { quantity })}
      disabled={maxQuantity === 0}
      className="btn-primary flex-1 h-12 px-3 py-0 leading-tight sm:text-lg disabled:bg-gray-200 disabled:text-gray-600 disabled:opacity-100"
    >
      <ShoppingCart size={20} />
      {maxQuantity === 0 ? "Stokda yoxdur" : "Səbətə əlavə et"}
    </button>
  );

  return (
    <div className="min-h-screen lg:pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-600 hover:text-primary transition-colors py-2.5 mb-3 group font-semibold"
        >
          <ChevronLeft
            size={20}
            className="group-hover:-translate-x-1 transition-transform"
          />
          Geri
        </button>

        {/* On wide screens the specs fill the place under the picture. */}
        <div className="grid grid-cols-1 lg:grid-cols-12 lg:grid-rows-[auto_1fr] items-start gap-6">
          <div className="min-w-0 lg:col-span-6 xl:col-span-7 space-y-4">
            <div className="h-72 sm:h-96 lg:h-112 bg-white rounded-2xl border border-line flex items-center justify-center p-6 sm:p-10 relative">
              <ProductImage
                src={product.images[activeImage]}
                alt={product.title}
                iconSize={64}
                className="size-full object-contain"
              />
              {hasBigDiscount(product) && (
                <div className="absolute top-4 left-4 bg-white text-ink font-bold px-3 py-1 text-sm rounded-lg">
                  -{Math.round(product.discountPercentage ?? 0)}%
                </div>
              )}
            </div>

            {product.images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-2 custom-scrollbar">
                {product.images.map((img, index) => (
                  <button
                    key={index}
                    onClick={() => setActiveImage(index)}
                    aria-label={`Şəkil ${index + 1}`}
                    aria-current={activeImage === index}
                    className={`size-20 shrink-0 rounded-xl border-2 transition-colors p-2 bg-white ${
                      activeImage === index
                        ? "border-primary"
                        : "border-line hover:border-primary"
                    }`}
                  >
                    <ProductImage
                      src={img}
                      alt=""
                      className="w-full h-full object-contain"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="min-w-0 lg:col-span-6 xl:col-span-5 lg:row-span-2 p-5 sm:p-8 bg-white rounded-2xl border border-line">
            <p lang="en" className="text-sm text-muted mb-1">
              {product.brand}
            </p>
            <h1 className="text-2xl md:text-3xl font-bold text-ink leading-tight wrap-break-word">
              {product.title}
            </h1>
            <p className="mt-3 mb-6 text-muted leading-relaxed">
              {product.description}
            </p>

            <div className="space-y-6">
              <div className="flex flex-wrap items-center gap-x-12 gap-y-4">
                <div className="flex flex-col">
                  {product?.discountedPrice && (
                    <span className="text-gray-500 line-through text-sm font-bold">
                      {formatPrice(product.price)} AZN
                    </span>
                  )}
                  <span className="text-3xl sm:text-4xl font-bold text-ink">
                    {formatPrice(price)}{" "}
                    <span className="text-2xl">AZN</span>
                  </span>
                </div>

                {maxQuantity > 0 && (
                  <div className="flex items-center bg-white rounded-xl border border-gray-200">
                    <button
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={quantity <= 1}
                      aria-label="Sayı azalt"
                      className="size-11 flex items-center justify-center text-gray-500 enabled:hover:text-primary disabled:text-gray-300 disabled:cursor-not-allowed transition-all"
                    >
                      <Minus size={16} />
                    </button>
                    <span
                      aria-live="polite"
                      className="w-10 text-center font-bold text-base text-slate-800">
                      {quantity}
                    </span>
                    <button
                      onClick={() =>
                        setQuantity((q) => Math.min(maxQuantity, q + 1))
                      }
                      disabled={quantity >= maxQuantity}
                      aria-label="Sayı artır"
                      className="size-11 flex items-center justify-center text-gray-500 enabled:hover:text-primary disabled:text-gray-300 disabled:cursor-not-allowed transition-all"
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                )}
              </div>

              {maxQuantity > 0 && maxQuantity < MAX_QUANTITY && (
                <p className="text-sm font-semibold text-amber-800">
                  Anbarda {maxQuantity} ədəd qalıb
                </p>
              )}

              <div className="flex gap-4">
                <div className="flex-3 flex max-lg:hidden">{cartButton}</div>
                <button
                  onClick={handleWishlist}
                  aria-label="İstək siyahısına əlavə et"
                  aria-pressed={Boolean(isWishlisted)}
                  className={`flex-1 h-12 bg-white border border-gray-300 rounded-xl flex items-center justify-center hover:bg-red-50 hover:border-red-100 hover:text-red-500 transition-all ${
                    isWishlisted ? "text-red-500" : "text-slate-900"
                  }`}
                >
                  <Heart
                    size={28}
                    fill={isWishlisted ? "currentColor" : "none"}
                  />
                </button>
              </div>

              <ul className="space-y-4 border-t border-line pt-6">
                {facts.map(({ Icon, title, text }) => (
                  <li key={title} className="flex gap-3">
                    <Icon size={22} className="shrink-0 text-muted" aria-hidden />
                    <div>
                      <p className="text-sm font-semibold text-ink">{title}</p>
                      <p className="text-sm text-muted">{text}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="min-w-0 lg:col-span-6 xl:col-span-7 p-5 sm:p-8 bg-white rounded-2xl border border-line">
            <h2 id="specs-title" className="text-xl font-bold text-ink mb-2">
              Texniki xüsusiyyətlər
            </h2>
            <table
              aria-labelledby="specs-title"
              className="w-full text-left text-sm sm:text-base"
            >
              <tbody className="divide-y divide-line">
                {specs.map(({ label, value }) => (
                  <tr key={label}>
                    <th scope="row" className="w-2/5 py-3 pr-4 font-normal text-muted">
                      {label}
                    </th>
                    <td className="py-3 font-semibold text-ink wrap-break-word">
                      {value}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* On phones the button would be far below the pictures. */}
      <section
        aria-label="Səbətə əlavə etmək"
        className="lg:hidden sticky bottom-0 z-50 mt-12 px-4 py-3 flex items-center gap-4 bg-white border-t border-gray-200 shadow-[0_-4px_12px_rgba(0,0,0,0.06)]"
      >
        <p className="text-lg sm:text-xl font-bold text-slate-900 whitespace-nowrap">
          {formatPrice(price)} AZN
        </p>
        {cartButton}
      </section>
    </div>
  );
};

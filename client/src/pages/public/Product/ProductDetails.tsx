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
  getDiscountPercent,
  getMaxQuantity,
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
  const discount = getDiscountPercent(product);

  const specs = [
    { label: "Brend", value: product.brand },
    { label: "Prosessor", value: product.processor },
    { label: "RAM", value: product.ram },
    { label: "Yaddaş", value: product.memory },
    { label: "Ekran", value: product.screen },
    { label: "Video kart (VRAM)", value: product.vram },
    { label: "Çəki", value: product.weight && `${product.weight} kq` },
    ...(product.specs ?? []),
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
      className="btn-primary flex-1 h-13 px-3 py-0 leading-tight disabled:bg-tint disabled:text-muted disabled:opacity-100"
    >
      <ShoppingCart size={20} />
      {maxQuantity === 0 ? "Stokda yoxdur" : "Səbətə əlavə et"}
    </button>
  );

  return (
    <div className="min-h-screen lg:pb-18">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <button
          onClick={() => navigate(-1)}
          className="group my-1 min-h-11 flex items-center gap-1.5 text-sm text-muted hover:text-primary transition-colors"
        >
          <ChevronLeft
            size={18}
            className="group-hover:-translate-x-1 transition-transform"
          />
          Geri
        </button>

        <div className="flex flex-col lg:flex-row lg:items-center">
          <div className="min-w-0 lg:w-2/3">
            <div className="stage relative rounded-panel overflow-hidden h-83 sm:h-110 lg:h-155">
              {/* On wide screens the panel covers the right edge of the stage,
                  so the product stands in the middle of the rest. */}
              <div className="relative h-full lg:mr-18 px-4 pb-6 lg:px-7.5 lg:pb-10 flex flex-col justify-end">
                <div className="stage-arch w-67 h-57 sm:w-85 sm:h-72 lg:w-118 lg:h-99" />
                <div className="stand">
                  <ProductImage
                    src={product.images[activeImage]}
                    alt={product.title}
                    iconSize={64}
                    className="relative z-10 w-full h-62 sm:h-85 lg:h-118 object-contain object-bottom"
                  />
                </div>
              </div>
              {discount > 0 && (
                <div className="absolute z-20 top-5 left-5 lg:top-7 lg:left-7 bg-white text-ink font-semibold px-3 py-1 text-sm rounded-lg">
                  -{discount}%
                </div>
              )}
            </div>

            {product.images.length > 1 && (
              <div className="mt-3 lg:mr-18 flex gap-3 overflow-x-auto pb-2 custom-scrollbar">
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

          <div className="relative z-10 min-w-0 lg:flex-1 max-lg:mt-3 lg:-ml-18 p-4.5 sm:p-5.5 lg:p-9.5 bg-white rounded-panel space-y-3 sm:space-y-4 lg:space-y-5">
            <div>
              <h1 className="mb-1.5 sm:mb-2.5 text-2xl sm:text-4xl xl:text-5xl font-medium tracking-tighter leading-none text-ink text-balance wrap-break-word">
                {product.title}
              </h1>
              <p className="max-sm:text-sm text-muted leading-normal sm:leading-relaxed">
                {product.description}
              </p>
            </div>

            <div className="flex flex-wrap items-end justify-between gap-3">
              <p className="flex flex-col text-ink whitespace-nowrap">
                {product?.discountedPrice && (
                  <span className="max-sm:text-sm text-muted line-through">
                    {formatPrice(product.price)} AZN
                  </span>
                )}
                <span className="text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tighter">
                  {formatPrice(price)} AZN
                </span>
              </p>

              {maxQuantity > 0 && (
                <div className="flex items-center bg-page rounded-xl text-ink">
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                    aria-label="Sayı azalt"
                    className="size-11 flex items-center justify-center enabled:hover:text-primary disabled:text-muted/50 disabled:cursor-not-allowed transition-colors"
                  >
                    <Minus size={16} />
                  </button>
                  <span
                    aria-live="polite"
                    className="w-8 text-center font-semibold"
                  >
                    {quantity}
                  </span>
                  <button
                    onClick={() =>
                      setQuantity((q) => Math.min(maxQuantity, q + 1))
                    }
                    disabled={quantity >= maxQuantity}
                    aria-label="Sayı artır"
                    className="size-11 flex items-center justify-center enabled:hover:text-primary disabled:text-muted/50 disabled:cursor-not-allowed transition-colors"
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

            <div className="flex gap-2.5">
              <div className="flex-1 flex max-lg:hidden">{cartButton}</div>
              <button
                onClick={handleWishlist}
                aria-label="İstək siyahısına əlavə et"
                aria-pressed={Boolean(isWishlisted)}
                className={`max-lg:flex-1 lg:w-13 h-13 rounded-xl flex items-center justify-center transition-colors ${
                  isWishlisted
                    ? "bg-red-50 text-red-600"
                    : "bg-page text-ink hover:text-red-600"
                }`}
              >
                <Heart size={22} fill={isWishlisted ? "currentColor" : "none"} />
              </button>
            </div>
          </div>
        </div>

        <div className="mt-3 lg:mt-5 grid lg:grid-cols-3 gap-3 lg:gap-5">
          <div className="min-w-0 lg:col-span-2 px-4.5 pt-4.5 pb-2 sm:px-5.5 sm:pt-5.5 sm:pb-2.5 lg:px-11 lg:pt-9.5 lg:pb-5.5 bg-white rounded-panel">
            <h2
              id="specs-title"
              className="mb-1.5 sm:mb-3 text-xl sm:text-3xl lg:text-4xl font-medium tracking-tighter text-ink wrap-break-word"
            >
              Texniki xüsusiyyətlər
            </h2>
            <table aria-labelledby="specs-title" className="w-full text-left max-sm:text-sm">
              <tbody className="divide-y divide-line">
                {specs.map(({ label, value }) => (
                  <tr key={label}>
                    <th scope="row" className="w-2/5 py-2 sm:py-3.5 pr-3 font-normal text-muted">
                      {label}
                    </th>
                    <td className="py-2 sm:py-3.5 max-sm:text-balance font-semibold text-ink wrap-break-word">
                      {value}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="rooms min-w-0 flex flex-col gap-2 sm:gap-3 lg:gap-4">
            {facts.map(({ Icon, title, text }) => (
              <li
                key={title}
                className="flex-1 px-4 py-2.5 sm:p-4.5 lg:p-6 flex items-center sm:items-start lg:items-center gap-3 sm:gap-3.5 rounded-2xl bg-(--wall) text-ink max-sm:text-sm"
              >
                <Icon size={26} className="shrink-0 max-sm:size-5.5" aria-hidden />
                <div className="min-w-0">
                  <p className="font-semibold">{title}</p>
                  <p>{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* On phones the button would be far below the pictures. */}
      <section
        aria-label="Səbətə əlavə etmək"
        className="lg:hidden sticky bottom-0 z-50 mt-8 pl-5.5 pr-3.5 py-3 flex items-center gap-3.5 bg-white rounded-t-2xl shadow-[0_-4px_12px_rgba(0,0,0,0.06)]"
      >
        <p className="text-lg sm:text-xl font-semibold tracking-tight text-ink whitespace-nowrap">
          {formatPrice(price)} AZN
        </p>
        {cartButton}
      </section>
    </div>
  );
};

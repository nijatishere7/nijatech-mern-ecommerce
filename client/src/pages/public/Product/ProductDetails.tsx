// Hooks
import { usePageTitle } from "@/hooks/usePageTitle";
import { useState, type MouseEvent } from "react";

// React Router
import { Link, useParams, useNavigate } from "react-router";

// Icons
import {
  Star,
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
  MAX_QUANTITY,
  formatPrice,
  getMaxQuantity,
  CATEGORY_LABELS,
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

type SpecRowProps = { label: string; value: string | number | null };

const SpecRow = ({ label, value }: SpecRowProps) => (
  <div className="flex items-center justify-between py-4 border border-gray-200 group hover:bg-gray-50/50 px-4 transition-colors rounded-xl">
    <span className="text-gray-500 font-medium">{label}</span>
    <span className="text-slate-900 font-bold">{value}</span>
  </div>
);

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
          primary: "#3b82f6",
          secondary: "#fff",
        },
      });
    }
  };

  if (isLoading)
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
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
            className="inline-block bg-primary text-white px-8 py-3 rounded-xl hover:bg-primary-dark transition-colors"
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

  const cartButton = (
    <button
      onClick={() => addToCart(product, { quantity })}
      disabled={maxQuantity === 0}
      className="flex-1 h-12 bg-primary text-white rounded-3xl font-bold text-lg flex items-center justify-center gap-3 enabled:hover:bg-primary-dark enabled:hover:-translate-y-1 transition-all shadow-2xl shadow-blue-200 disabled:bg-gray-200 disabled:text-gray-600 disabled:shadow-none disabled:cursor-not-allowed"
    >
      <ShoppingCart size={24} />
      {maxQuantity === 0 ? "Stokda yoxdur" : "Səbətə əlavə et"}
    </button>
  );

  return (
    <div className="bg-white min-h-screen lg:pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-500 hover:text-primary transition-colors py-2.5 mb-5 group font-semibold"
        >
          <ChevronLeft
            size={20}
            className="group-hover:-translate-x-1 transition-transform"
          />
          Geri
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-6 xl:col-span-7 space-y-6">
            <div className="min-h-64 bg-[#F9FAFB] rounded-[40px] overflow-hidden border border-gray-100 flex items-center justify-center p-8 md:p-16 relative">
              <ProductImage
                src={product?.images[activeImage]}
                alt={product?.title}
                iconSize={64}
                className="max-w-full max-h-full object-contain hover:scale-110 transition-transform duration-500"
              />
              {(product.discountPercentage ?? 0) > 0 && (
                <div className="absolute top-8 left-8 bg-green-700 text-white font-bold px-3 py-1 text-sm rounded-2xl shadow-xl shadow-red-100">
                  -{product.discountPercentage}%
                </div>
              )}
            </div>

            <div className="flex gap-4 overflow-x-auto pb-2 custom-scrollbar">
              {product?.images.map((img, index) => (
                <button
                  key={index}
                  onClick={() => setActiveImage(index)}
                  aria-label={`Şəkil ${index + 1}`}
                  aria-current={activeImage === index}
                  className={`w-24 h-24 shrink-0 rounded-2xl border-2 transition-all p-2 bg-gray-50 ${
                    activeImage === index
                      ? "border-primary shadow-lg shadow-blue-50"
                      : "border-transparent opacity-50 hover:opacity-100"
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
          </div>

          <div className="lg:col-span-6 xl:col-span-5 flex flex-col justify-start">
            <div className="mb-6">
              <span className="inline-block bg-blue-50 text-primary px-4 py-1.5 rounded-xl text-xs font-black uppercase tracking-widest mb-4">
                {product?.brand}
              </span>
              <h1 className="text-2xl md:text-4xl font-black text-slate-900 leading-[1.1] mb-4">
                {product?.title}
              </h1>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1 bg-yellow-50 px-3 py-1 rounded-lg">
                  <Star size={18} className="text-yellow-400 fill-yellow-400" />
                  <span className="text-slate-900 font-black">
                    {product?.rating}
                  </span>
                </div>
              </div>
            </div>

            <p className="text-gray-500 text-lg leading-relaxed mb-8 border-l-4 border-primary pl-6 bg-blue-50/30 py-4 rounded-r-2xl">
              {product?.description}
            </p>

            <div className="space-y-8">
              <div className="flex flex-wrap items-center gap-x-12 gap-y-4">
                <div className="flex flex-col">
                  {product?.discountedPrice && (
                    <span className="text-gray-500 line-through text-sm font-bold">
                      {formatPrice(product.price)} AZN
                    </span>
                  )}
                  <span className="text-4xl font-bold text-slate-900 tracking-tighter">
                    {formatPrice(product?.discountedPrice || product?.price)}{" "}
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
                  className={`flex-1 h-12 bg-white border-2 border-gray-100 rounded-3xl font-bold flex items-center justify-center hover:bg-red-50 hover:border-red-100 hover:text-red-500 transition-all ${
                    isWishlisted ? "text-red-500" : "text-slate-900"
                  }`}
                >
                  <Heart
                    size={28}
                    fill={isWishlisted ? "currentColor" : "none"}
                  />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-4 border-t border-gray-100 pt-8">
                <div className="flex flex-col items-center gap-2">
                  <div className="w-12 h-12 bg-green-200 rounded-2xl flex items-center justify-center text-slate-900 border border-slate-100">
                    <Truck size={22} />
                  </div>
                  <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">
                    Sürətli Karqo
                  </span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className="w-12 h-12 bg-blue-200 rounded-2xl flex items-center justify-center text-slate-900 border border-slate-100">
                    <ShieldCheck size={22} />
                  </div>
                  <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">
                    Orijinal Məhsul
                  </span>
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className="w-12 h-12 bg-purple-200 rounded-2xl flex items-center justify-center text-slate-900 border border-slate-100">
                    <RefreshCcw size={22} />
                  </div>
                  <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">
                    14 Gün İadə
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-20 border-t border-gray-200 pt-12">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-1.5 h-8 bg-primary rounded-full"></div>
            <h2 className="text-2xl font-bold text-slate-900 uppercase tracking-tight">
              Texniki Xüsusiyyətlər
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4">
            {product?.brand && <SpecRow label="Brend" value={product.brand} />}
            {product?.processor && (
              <SpecRow label="Prosessor" value={product.processor} />
            )}
            {product?.ram && <SpecRow label="RAM" value={product.ram} />}
            {product?.memory && (
              <SpecRow label="Yaddaş" value={product.memory} />
            )}
            {product?.screen && (
              <SpecRow label="Ekran" value={product.screen} />
            )}
            {product?.vram && (
              <SpecRow label="Video Kart (VRAM)" value={product.vram} />
            )}
            {product?.weight && (
              <SpecRow label="Çəki" value={`${product.weight} kq`} />
            )}
            {product?.category && (
              <SpecRow label="Kateqoriya" value={categoryName} />
            )}
          </div>
        </div>
      </div>

      {/* On phones the button would be far below the pictures. */}
      <section
        aria-label="Səbətə əlavə etmək"
        className="lg:hidden sticky bottom-0 z-50 mt-12 px-4 py-3 flex items-center gap-4 bg-white border-t border-gray-200 shadow-[0_-4px_12px_rgba(0,0,0,0.06)]"
      >
        <p className="text-xl font-bold text-slate-900 whitespace-nowrap">
          {formatPrice(product.discountedPrice || product.price)} AZN
        </p>
        {cartButton}
      </section>
    </div>
  );
};

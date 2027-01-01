// Hooks
import { useState, type ChangeEvent, type SubmitEvent } from "react";
import { useDialog } from "@/hooks/useDialog";

// Icons
import { X, Save } from "lucide-react";

// Redux
import {
  useCreateProductMutation,
  useUpdateProductMutation,
} from "@/redux/services/productApi";

// Utils
import { CATEGORY_LABELS, getErrorMessage } from "@/utils";
import { confirmAction } from "@/utils/confirm";

// Toast
import toast from "react-hot-toast";

// Types
import type { Product, ProductFields } from "@/types";

const EMPTY_PRODUCT: ProductFields = {
  title: "",
  price: "",
  discountedPrice: "",
  stock: "",
  description: "",
  brand: "",
  category: "",
  rating: 0,
  images: [""],
  ram: "",
  processor: "",
  screen: "",
  memory: "",
  vram: "",
  weight: "",
};

const SPECS = [
  { name: "ram", label: "RAM" },
  { name: "processor", label: "Prosessor" },
  { name: "screen", label: "Ekran" },
  { name: "memory", label: "Yaddaş" },
  { name: "vram", label: "Video kart (VRAM)" },
  { name: "weight", label: "Çəki (kq)" },
] as const;

type ProductModalProps = { onClose: () => void; editData: Product | null };

export const ProductModal = ({ onClose, editData }: ProductModalProps) => {
  const savedData: ProductFields = editData ?? EMPTY_PRODUCT;

  const [formData, setFormData] = useState(savedData);

  const [createProduct, { isLoading: isCreating }] = useCreateProductMutation();

  const [updateProduct, { isLoading: isUpdating }] = useUpdateProductMutation();

  const isSaving = isCreating || isUpdating;

  const handleClose = async () => {
    if (isSaving) return;

    const canClose =
      formData === savedData ||
      (await confirmAction({
        title: "Dəyişikliklər saxlanılmasın?",
        text: "Yazdıqlarınız itəcək.",
        confirmText: "Bəli, bağla",
        cancelText: "Redaktəyə qayıt",
        isDanger: true,
      }));
    if (canClose) onClose();
  };

  const dialog = useDialog(true, handleClose);

  const title = editData ? "Məhsulu Redaktə Et" : "Yeni Məhsul Əlavə Et";

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageUrlChange = (index: number, value: string) => {
    const newImages = [...formData.images];
    newImages[index] = value;
    setFormData((prev) => ({ ...prev, images: newImages }));
  };

  const addImageField = () =>
    setFormData((prev) => ({ ...prev, images: [...prev.images, ""] }));

  const handleSubmit = async (e: SubmitEvent) => {
    e.preventDefault();

    if (Number(formData.discountedPrice) >= Number(formData.price)) {
      return toast.error("Endirimli qiymət adi qiymətdən az olmalıdır");
    }

    const dataToSubmit: ProductFields = {
      ...formData,
      price: Number(formData.price),
      images: formData.images.filter((img) => img.trim() !== ""),
    };
    // Orders may have lowered the stock while this window was open.
    if (editData && formData.stock === editData.stock) delete dataToSubmit.stock;

    const loadingToast = toast.loading(
      editData ? "Yenilənir..." : "Yaradılır...",
    );

    try {
      if (editData) {
        await updateProduct({ id: editData._id, ...dataToSubmit }).unwrap();
        toast.success("Məhsul uğurla yeniləndi!", { id: loadingToast });
      } else {
        await createProduct(dataToSubmit).unwrap();
        toast.success("Yeni məhsul əlavə edildi!", { id: loadingToast });
      }
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err) || "Xəta baş verdi!", { id: loadingToast });
    }
  };

  return (
    <div className="fixed inset-0 z-70 flex items-center justify-center bg-black/40 md:p-4">
      <div
        {...dialog}
        aria-label={title}
        className="flex flex-col bg-white w-full md:max-w-4xl max-md:h-dvh md:max-h-[90dvh] overflow-hidden outline-none md:rounded-2xl shadow-2xl"
      >
        <div className="px-4 md:px-6 py-3 md:py-4 border-b border-slate-100 flex justify-between items-center">
          <h2 className="text-xl font-bold text-slate-800 tracking-wide">
            {title}
          </h2>
          <button
            onClick={handleClose}
            aria-label="Bağla"
            className="p-2 max-md:p-3 max-md:-mr-2 hover:bg-slate-100 rounded-full transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* The buttons stay in place while the fields scroll. */}
        <form onSubmit={handleSubmit} className="flex-1 min-h-0 flex flex-col">
          <div className="flex-1 min-h-0 overflow-y-auto p-4 md:p-6 space-y-8">
            <section className="space-y-4">
              <h3 className="text-sm font-bold text-slate-800">
                Ümumi Məlumatlar
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label
                    htmlFor="product-title"
                    className="text-xs font-bold text-slate-500 ml-1"
                  >
                    Məhsulun Adı
                  </label>
                  <input
                    id="product-title"
                    required
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-base sm:text-sm focus:ring-2 focus:ring-primary/40 outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label
                      htmlFor="product-brand"
                      className="text-xs font-bold text-slate-500 ml-1"
                    >
                      Brend
                    </label>
                    <input
                      id="product-brand"
                      required
                      name="brand"
                      value={formData.brand}
                      onChange={handleChange}
                      className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-base sm:text-sm focus:ring-2 focus:ring-primary/40 outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label
                      htmlFor="product-category"
                      className="text-xs font-bold text-slate-500 ml-1"
                    >
                      Kateqoriya
                    </label>
                    <select
                      id="product-category"
                      required
                      name="category"
                      value={formData.category}
                      onChange={handleChange}
                      className="w-full pl-4 py-2 bg-slate-50 border border-r-12 border-transparent ring-1 ring-slate-200 rounded-xl text-base sm:text-sm focus:ring-2 focus:ring-primary/40 outline-none"
                    >
                      <option value="">Seçin</option>
                      {Object.entries(CATEGORY_LABELS).map(([category, label]) => (
                        <option key={category} value={category}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="space-y-1">
                  <label
                    htmlFor="product-price"
                    className="text-xs font-bold text-slate-500 ml-1"
                  >
                    Qiymət (AZN)
                  </label>
                  <input
                    id="product-price"
                    required
                    type="number"
                    step="0.01"
                    inputMode="decimal"
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-base sm:text-sm focus:ring-2 focus:ring-primary/40 outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label
                    htmlFor="product-discountedPrice"
                    className="text-xs font-bold text-slate-500 ml-1"
                  >
                    Endirimli Qiymət
                  </label>
                  <input
                    id="product-discountedPrice"
                    type="number"
                    step="0.01"
                    inputMode="decimal"
                    name="discountedPrice"
                    value={formData.discountedPrice ?? ""}
                    onChange={handleChange}
                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-base sm:text-sm focus:ring-2 focus:ring-primary/40 outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label
                    htmlFor="product-stock"
                    className="text-xs font-bold text-slate-500 ml-1"
                  >
                    Stok (ədəd)
                  </label>
                  <input
                    id="product-stock"
                    type="number"
                    min="0"
                    step="1"
                    name="stock"
                    placeholder="Limitsiz"
                    value={formData.stock ?? ""}
                    onChange={handleChange}
                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-base sm:text-sm focus:ring-2 focus:ring-primary/40 outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label
                    htmlFor="product-rating"
                    className="text-xs font-bold text-slate-500 ml-1"
                  >
                    Reytinq (0-5)
                  </label>
                  <input
                    id="product-rating"
                    type="number"
                    step="0.1"
                    name="rating"
                    value={formData.rating}
                    onChange={handleChange}
                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-base sm:text-sm focus:ring-2 focus:ring-primary/40 outline-none"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label
                  htmlFor="product-description"
                  className="text-xs font-bold text-slate-500 ml-1"
                >
                  Təsvir
                </label>
                <textarea
                  id="product-description"
                  required
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={3}
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-base sm:text-sm focus:ring-2 focus:ring-primary/40 outline-none resize-none"
                  placeholder="Məhsul haqqında ətraflı məlumat..."
                ></textarea>
              </div>
            </section>

            <section className="space-y-4">
              <h3 className="text-sm font-bold text-slate-800">
                Texniki Xüsusiyyətlər
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {SPECS.map(({ name, label }) => (
                  <div key={name} className="space-y-1">
                    <label
                      htmlFor={`product-${name}`}
                      className="text-xs font-bold text-slate-500 ml-1"
                    >
                      {label}
                    </label>
                    <input
                      id={`product-${name}`}
                      name={name}
                      value={formData[name] ?? ""}
                      onChange={handleChange}
                      className="w-full px-3 py-1.5 bg-slate-50 border border-slate-100 rounded-lg text-base sm:text-xs outline-none focus:border-primary"
                    />
                  </div>
                ))}
              </div>
            </section>

            <section className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-bold text-slate-800">
                  Məhsul Şəkilləri (URL)
                </h3>
                <button
                  type="button"
                  onClick={addImageField}
                  className="max-md:min-h-11 max-md:px-4 whitespace-nowrap text-xs font-bold bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full hover:bg-emerald-100"
                >
                  + Yeni URL
                </button>
              </div>
              <div className="space-y-2">
                {formData.images.map((url, idx) => (
                  <input
                    key={idx}
                    value={url}
                    onChange={(e) => handleImageUrlChange(idx, e.target.value)}
                    placeholder={`Şəkil URL ${idx + 1}`}
                    aria-label={`Şəkil URL ${idx + 1}`}
                    aria-describedby="product-images-note"
                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-base sm:text-xs outline-none focus:ring-1 focus:ring-emerald-200"
                  />
                ))}
              </div>
              <p id="product-images-note" className="ml-1 text-xs text-slate-600">
                Şəffaf fonlu şəkil (PNG və ya WebP) istifadə edin
              </p>
            </section>
          </div>

          <div className="flex justify-end gap-3 px-4 md:px-6 py-3 md:py-4 border-t border-slate-100">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 sm:px-6 py-2.5 whitespace-nowrap text-sm font-bold text-slate-500 hover:text-slate-800 transition-colors"
            >
              Ləğv et
            </button>
            <button
              disabled={isSaving}
              type="submit"
              className="btn-primary max-md:flex-1 max-md:px-4 whitespace-nowrap text-sm"
            >
              {isSaving ? (
                "Yadda saxlanılır..."
              ) : (
                <>
                  <Save size={18} />{" "}
                  {editData ? "Dəyişiklikləri Saxla" : "Məhsulu Yarat"}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

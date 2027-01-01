// Hooks
import { usePageTitle } from "@/hooks/usePageTitle";
import { useRemoveAvatar } from "@/hooks/useRemoveAvatar";
import { useState, type ChangeEvent, type FormEvent } from "react";

// Redux
import { setUser } from "@/redux/slices/authSlice";
import { useSelector, useDispatch } from "react-redux";
import type { RootState } from "@/redux/store";
import { useUpdateProfileMutation } from "@/redux/services/userApi";

// Utils
import { ROLE_LABELS, getErrorMessage } from "@/utils";

// Toast
import toast from "react-hot-toast";

// Icons
import {
  User,
  Camera,
  Save,
  Mail,
  Phone,
  Briefcase,
  Loader2,
  Trash2,
} from "lucide-react";

export const SettingsPage = () => {
  usePageTitle("Ayarlar");

  const dispatch = useDispatch();

  const { user } = useSelector((state: RootState) => state.auth);

  const [updateProfile, { isLoading }] = useUpdateProfileMutation();
  const { removeAvatar, isRemoving } = useRemoveAvatar();
  const isBusy = isLoading || isRemoving;

  const [formData, setFormData] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
  });

  // A chosen picture that is not saved yet.
  const [newAvatar, setNewAvatar] = useState<{
    file: File;
    url: string;
  } | null>(null);

  const preview = newAvatar?.url ?? user?.avatar;

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      e.target.value = ""; // or choosing the same file again does nothing
      if (file.size > 2 * 1024 * 1024) {
        return toast.error("Şəkil ölçüsü 2MB-dan çox olmamalıdır!");
      }
      setNewAvatar({ file, url: URL.createObjectURL(file) });
    }
  };

  // Happens at once, unlike the other changes, so a chosen picture goes too.
  const handleRemove = async () => {
    if (await removeAvatar()) setNewAvatar(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) return toast.error("Adınızı daxil edin");

    const data = new FormData();
    data.append("name", formData.name);
    data.append("phone", formData.phone);
    if (newAvatar) data.append("avatar", newAvatar.file);

    try {
      const response = await updateProfile(data).unwrap();

      dispatch(setUser(response));
      setFormData({ name: response.name, phone: response.phone || "" });
      setNewAvatar(null);

      toast.success("Profil uğurla yeniləndi!");
    } catch (err) {
      toast.error(getErrorMessage(err) || "Xəta baş verdi");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 md:space-y-6 md:pb-10">
      <div className="flex flex-col gap-1">
        <h1 className="text-xl md:text-2xl font-bold text-slate-900 tracking-wide">
          Hesab Ayarları
        </h1>
        <p className="text-sm text-slate-600 font-medium tracking-wide">
          Profilinizi idarə edin
        </p>
      </div>

      <section className="bg-white rounded-xl border border-slate-100 shadow-xs overflow-hidden">
        <div className="px-4 py-3 md:p-5 border-b border-slate-50 flex items-center gap-2 text-primary">
          <User size={18} />
          <h2 className="text-sm font-bold text-slate-800">
            Profil Məlumatları
          </h2>
        </div>

        <div className="p-4 md:p-6 space-y-5 md:space-y-8">
          <div className="flex items-center gap-4 md:gap-6">
            <div className="relative group shrink-0">
              <div className="portrait size-24 rounded-full flex items-center justify-center overflow-hidden">
                {preview ? (
                  <img
                    src={preview}
                    className="w-full h-full object-cover"
                    alt="Profil şəkli"
                  />
                ) : (
                  <span className="text-4xl font-medium text-ink">
                    {user?.name?.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <label className="absolute -bottom-1 -right-1 p-2.5 max-md:p-3 bg-primary text-white rounded-xl shadow-lg hover:scale-110 transition-all cursor-pointer border-2 border-white focus-within:ring-2 focus-within:ring-primary">
                <Camera size={16} />
                <span className="sr-only">Profil şəklini dəyiş</span>
                <input
                  type="file"
                  className="sr-only"
                  disabled={isBusy}
                  onChange={handleImageChange}
                  accept="image/*"
                />
              </label>
            </div>
            <div>
              <p className="text-sm font-bold text-slate-700">Profil Şəkli</p>
              <p className="text-xs text-slate-500 font-medium mt-1">
                PNG, JPG və ya WebP, max 2MB.
              </p>
              {user?.avatar && (
                <button
                  type="button"
                  onClick={handleRemove}
                  disabled={isBusy}
                  className="-ml-3 mt-1 min-h-11 px-3 inline-flex items-center gap-2 rounded-xl text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50 transition-colors"
                >
                  {isRemoving ? (
                    <Loader2 className="animate-spin" size={16} />
                  ) : (
                    <Trash2 size={16} />
                  )}
                  Şəkli sil
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-6">
            <div className="space-y-1.5">
              <label
                htmlFor="settings-name"
                className="text-xs font-bold text-slate-500 ml-1"
              >
                Tam Adınız
              </label>
              <div className="relative">
                <User
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                />
                <input
                  id="settings-name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50/50 border border-slate-100 rounded-xl text-base sm:text-sm font-semibold outline-none focus:ring-2 focus:ring-primary/40 transition-all"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="settings-email"
                className="text-xs font-bold text-slate-500 ml-1"
              >
                E-poçt
              </label>
              <div className="relative">
                <Mail
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                />
                <input
                  id="settings-email"
                  type="email"
                  value={user?.email || ""}
                  disabled
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-100 border border-slate-100 rounded-xl text-base sm:text-sm font-semibold text-slate-500 cursor-not-allowed"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="settings-phone"
                className="text-xs font-bold text-slate-500 ml-1"
              >
                Telefon
              </label>
              <div className="relative">
                <Phone
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                />
                <input
                  id="settings-phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50/50 border border-slate-100 rounded-xl text-base sm:text-sm font-semibold outline-none focus:ring-2 focus:ring-primary/40 transition-all"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="settings-role"
                className="text-xs font-bold text-slate-500 ml-1"
              >
                Vəzifə
              </label>
              <div className="relative">
                <Briefcase
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                />
                <input
                  id="settings-role"
                  type="text"
                  value={ROLE_LABELS[user?.role ?? "admin"]}
                  disabled
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-100 border border-slate-100 rounded-xl text-base sm:text-sm font-semibold text-slate-500 cursor-not-allowed"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="flex items-center justify-end gap-3 md:pt-4 md:border-t border-slate-100">
        <button
          type="submit"
          disabled={isBusy}
          className="btn-primary max-md:w-full text-sm"
        >
          {isLoading ? (
            <Loader2 className="animate-spin" size={18} />
          ) : (
            <Save size={18} />
          )}
          Dəyişiklikləri Saxla
        </button>
      </div>
    </form>
  );
};

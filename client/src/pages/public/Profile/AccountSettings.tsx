// Hooks
import { useState, type SubmitEvent } from "react";
import { useFormErrors } from "@/hooks/useFormErrors";

// Icons
import { Lock, Trash2 } from "lucide-react";

// Redux
import { useDispatch } from "react-redux";
import { logout } from "@/redux/slices/authSlice";
import { clearCart } from "@/redux/slices/cartSlice";

// Axios
import API from "@/api/axios";

// Toast
import toast from "react-hot-toast";

// React Router
import { useNavigate } from "react-router";

// Utils
import {
  PASSWORD_HINT,
  getErrorMessage,
  getNewPasswordError,
  getRepeatError,
} from "@/utils";
import { confirmAction } from "@/utils/confirm";

// Components
import { FieldNote, FormError } from "@/components/shared";

// Types
import type { User } from "@/types";

export const AccountSettings = ({ user }: { user: User }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [isSaving, setIsSaving] = useState(false);

  const { errors, check, setFormError, formProps, getFieldProps } =
    useFormErrors();

  const handleChangePassword = async (e: SubmitEvent) => {
    e.preventDefault();

    const { currentPassword, newPassword, confirmPassword } = passwordData;
    const isCorrect = check({
      "profile-current-password": !currentPassword && "Cari şifrəni daxil edin",
      "profile-new-password": getNewPasswordError(newPassword),
      "profile-confirm-password": getRepeatError(newPassword, confirmPassword),
    });
    if (!isCorrect) return;

    setIsSaving(true);
    try {
      await API.put("/auth/profile", {
        currentPassword,
        password: newPassword,
      });

      toast.success("Şifrəniz uğurla yeniləndi!");
      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (error) {
      setFormError(getErrorMessage(error) || "Xəta baş verdi");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    const isConfirmed = await confirmAction({
      title: "Hesabınızı silmək istədiyinizə əminsiniz?",
      text: "Bu əməliyyat geri qaytarıla bilməz!",
      confirmText: "Bəli, silinsin",
      isDanger: true,
    });
    if (!isConfirmed) return;

    try {
      const cartKey = `cart_${user._id}`;
      await API.delete("/auth/profile");

      dispatch(logout());
      dispatch(clearCart());
      localStorage.removeItem("userInfo");
      localStorage.removeItem(cartKey);
      localStorage.removeItem(`wishlist_${user._id}`);
      toast.success("Hesabınız uğurla silindi.");
      navigate("/auth");
    } catch (error) {
      // The full error object contains the login token.
      console.error("Silmə xətası:", (error as Error).message);
      toast.error(getErrorMessage(error) || "Hesab silinərkən xəta baş verdi");
    }
  };

  return (
    <div className="space-y-3 lg:space-y-5">
      <div className="bg-white rounded-panel p-5 sm:p-8">
        <div className="flex items-center gap-3.5 mb-5 sm:mb-7">
          <div className="bg-tint p-3 rounded-lg text-primary">
            <Lock size={22} />
          </div>
          <div>
            <h2 className="text-2xl lg:text-3xl font-medium tracking-tighter text-ink">
              Şifrəni Dəyişdir
            </h2>
            <p className="mt-1 text-sm text-muted">
              Hesabınızın təhlükəsizliyi üçün mütəmadi olaraq şifrənizi
              yeniləyin.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleChangePassword}
          {...formProps}
          className="max-w-md space-y-3.5 sm:space-y-5 max-sm:[&_input]:mb-0"
        >
          <div className="space-y-1.5 sm:space-y-2">
            <label
              htmlFor="profile-current-password"
              className="block text-sm font-semibold text-ink"
            >
              Cari Şifrə
            </label>
            <input
              {...getFieldProps("profile-current-password")}
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              value={passwordData.currentPassword}
              onChange={(e) =>
                setPasswordData({
                  ...passwordData,
                  currentPassword: e.target.value,
                })
              }
              className="w-full px-4.5 py-3 rounded-xl border border-line text-ink focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all aria-invalid:border-red-500"
            />
            <FieldNote
              id="profile-current-password"
              error={errors["profile-current-password"]}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
            <div className="space-y-1.5 sm:space-y-2 max-sm:[&>p.text-muted]:hidden">
              <label
                htmlFor="profile-new-password"
                className="block text-sm font-semibold text-ink"
              >
                Yeni Şifrə
              </label>
              <input
                {...getFieldProps("profile-new-password")}
                autoComplete="new-password"
                value={passwordData.newPassword}
                onChange={(e) =>
                  setPasswordData({
                    ...passwordData,
                    newPassword: e.target.value,
                  })
                }
                type="password"
                placeholder="••••••••"
                className="w-full px-4.5 py-3 rounded-xl border border-line text-ink focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all aria-invalid:border-red-500"
              />
              <FieldNote
                id="profile-new-password"
                error={errors["profile-new-password"]}
                hint={PASSWORD_HINT}
              />
            </div>
            <div className="space-y-1.5 sm:space-y-2">
              <label
                htmlFor="profile-confirm-password"
                className="block text-sm font-semibold text-ink"
              >
                Təkrar Yeni Şifrə
              </label>
              <input
                {...getFieldProps("profile-confirm-password")}
                autoComplete="new-password"
                value={passwordData.confirmPassword}
                onChange={(e) =>
                  setPasswordData({
                    ...passwordData,
                    confirmPassword: e.target.value,
                  })
                }
                type="password"
                placeholder="••••••••"
                className="w-full px-4.5 py-3 rounded-xl border border-line text-ink focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all aria-invalid:border-red-500"
              />
              <FieldNote
                id="profile-confirm-password"
                error={errors["profile-confirm-password"]}
              />
            </div>
          </div>

          <FormError text={errors.form} />

          <button
            type="submit"
            disabled={isSaving}
            className="btn-primary"
          >
            {isSaving ? "Yenilənir..." : "Şifrəni Yenilə"}
          </button>
        </form>
      </div>

      <div className="bg-red-50 rounded-panel p-5 sm:p-8">
        <div className="flex items-center gap-3 mb-2.5 sm:mb-4">
          <Trash2 className="text-red-700" size={22} />
          <h2 className="text-2xl font-medium tracking-tighter text-red-700">
            Təhlükəli Zona
          </h2>
        </div>
        <p className="text-red-700 text-sm font-medium mb-4 sm:mb-6 max-w-xl">
          Hesabınızı sildikdə fərdi məlumatlarınız həmişəlik silinir.{" "}
          <span className="max-sm:hidden">
            Bitmiş sifarişlər yalnız satış uçotu üçün, şəxsi məlumatlar olmadan
            saxlanılır.{" "}
          </span>
          Tamamlanmamış sifarişiniz varsa, hesab silinmir.
          <span className="max-sm:hidden">
            {" "}
            Bu əməliyyat geri qaytarıla bilməz.
          </span>
        </p>
        <button
          onClick={handleDeleteAccount}
          className="bg-white text-red-700 border border-red-200 px-6 py-3 rounded-xl font-semibold hover:bg-red-700 hover:text-white transition-colors"
        >
          Hesabımı sil
        </button>
      </div>
    </div>
  );
};

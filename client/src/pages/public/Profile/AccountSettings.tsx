// Hooks
import { useState, type SubmitEvent } from "react";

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

// Swal
import Swal from "sweetalert2";

// React Router
import { useNavigate } from "react-router";

// Utils
import { getErrorMessage } from "@/utils";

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

  const handleChangePassword = async (e: SubmitEvent) => {
    e.preventDefault();

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      return toast.error("Yeni şifrələr uyğun gəlmir!");
    }

    try {
      await API.put("/auth/profile", {
        currentPassword: passwordData.currentPassword,
        password: passwordData.newPassword,
      });

      toast.success("Şifrəniz uğurla yeniləndi!");
      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (error) {
      toast.error(getErrorMessage(error) || "Xəta baş verdi");
    }
  };

  const handleDeleteAccount = () => {
    Swal.fire({
      title: "Hesabınızı silmək istədiyinizə əminsiniz?",
      text: "Bu əməliyyat geri qaytarıla bilməz!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Bəli, silinsin",
      cancelButtonText: "Xeyr",
    }).then(async (result) => {
      if (result.isConfirmed) {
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
          toast.error(
            getErrorMessage(error) || "Hesab silinərkən xəta baş verdi",
          );
        }
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
        <div className="flex items-center gap-3 mb-8">
          <div className="bg-amber-100 p-2.5 rounded-xl text-amber-600">
            <Lock size={22} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              Şifrəni Dəyişdir
            </h3>
            <p className="text-sm text-gray-500">
              Hesabınızın təhlükəsizliyi üçün mütəmadi olaraq şifrənizi
              yeniləyin.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleChangePassword}
          className="max-w-md space-y-5"
        >
          <div className="space-y-2">
            <label
              htmlFor="profile-current-password"
              className="text-xs font-bold text-gray-500 uppercase ml-1"
            >
              Cari Şifrə
            </label>
            <input
              id="profile-current-password"
              type="password"
              placeholder="••••••••"
              value={passwordData.currentPassword}
              onChange={(e) =>
                setPasswordData({
                  ...passwordData,
                  currentPassword: e.target.value,
                })
              }
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-100 focus:border-primary outline-none transition-all"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label
                htmlFor="profile-new-password"
                className="text-xs font-bold text-gray-500 uppercase ml-1"
              >
                Yeni Şifrə
              </label>
              <input
                id="profile-new-password"
                value={passwordData.newPassword}
                onChange={(e) =>
                  setPasswordData({
                    ...passwordData,
                    newPassword: e.target.value,
                  })
                }
                type="password"
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-100 focus:border-primary outline-none transition-all"
              />
            </div>
            <div className="space-y-2">
              <label
                htmlFor="profile-confirm-password"
                className="text-xs font-bold text-gray-500 uppercase ml-1"
              >
                Təkrar Yeni Şifrə
              </label>
              <input
                id="profile-confirm-password"
                value={passwordData.confirmPassword}
                onChange={(e) =>
                  setPasswordData({
                    ...passwordData,
                    confirmPassword: e.target.value,
                  })
                }
                type="password"
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-100 focus:border-primary outline-none transition-all"
              />
            </div>
          </div>

          <button
            type="submit"
            className="bg-slate-900 text-white px-8 py-3 rounded-xl font-bold hover:bg-slate-800 transition-all shadow-lg shadow-slate-200"
          >
            Şifrəni Yenilə
          </button>
        </form>
      </div>

      <div className="bg-red-50 rounded-3xl p-8 border border-red-100">
        <div className="flex items-center gap-3 mb-4">
          <Trash2 className="text-red-500" size={22} />
          <h3 className="text-lg font-bold text-red-700">
            Təhlükəli Zona
          </h3>
        </div>
        <p className="text-red-700 text-sm font-medium mb-6 max-w-xl">
          Hesabınızı sildikdə fərdi məlumatlarınız həmişəlik silinir. Bitmiş
          sifarişlər yalnız satış uçotu üçün, şəxsi məlumatlar olmadan
          saxlanılır. Tamamlanmamış sifarişiniz varsa, hesab silinmir. Bu
          əməliyyat geri qaytarıla bilməz.
        </p>
        <button
          onClick={handleDeleteAccount}
          className="bg-white text-red-600 border border-red-200 px-6 py-3 rounded-xl font-bold hover:bg-red-600 hover:text-white transition-all duration-300 shadow-sm"
        >
          Hesabımı sil
        </button>
      </div>
    </div>
  );
};

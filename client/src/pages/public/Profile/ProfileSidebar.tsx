// Hooks
import { useState, type ChangeEvent } from "react";

// Icons
import { ChevronRight, Edit3, LogOut, ShieldCheck } from "lucide-react";

// Redux
import { useDispatch } from "react-redux";
import { setUser } from "@/redux/slices/authSlice";
import { clearCart } from "@/redux/slices/cartSlice";

// Axios
import API from "@/api/axios";
import { signOut } from "@/api/session";

// Toast
import toast from "react-hot-toast";

// React Router
import { Link, useNavigate } from "react-router";

// Utils
import { getErrorMessage } from "@/utils";
import { PROFILE_TABS } from "./profileTabs";

// Types
import type { User } from "@/types";

type ProfileSidebarProps = {
  user: User;
  activeTab: string;
  onSelect: (tab: string) => void;
};

export const ProfileSidebar = ({
  user,
  activeTab,
  onSelect,
}: ProfileSidebarProps) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [uploading, setUploading] = useState(false);

  const handleAvatarChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("image", file);

    try {
      setUploading(true);
      const { data } = await API.put<User>("/auth/profile/avatar", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      dispatch(setUser(data));
      toast.success("Profil şəkli yeniləndi!");
    } catch (error) {
      toast.error(
        getErrorMessage(error) || "Şəkil yüklənərkən xəta baş verdi",
      );
    } finally {
      setUploading(false);
    }
  };

  const handleLogout = async () => {
    if (!(await signOut(dispatch))) return;
    dispatch(clearCart());
    toast.success("Hesabdan çıxış edildi");
    navigate("/auth");
  };

  return (
    <aside className="w-full lg:w-72 shrink-0">
      <div className="relative bg-white rounded-2xl shadow-sm p-4 lg:p-6 border border-gray-100">
        <div className="flex lg:flex-col items-center gap-4 mb-4 lg:mb-8 max-lg:pr-10 sm:max-lg:pr-24">
          <div className="relative group size-14 lg:size-24 shrink-0">
            <div className="w-full h-full bg-primary rounded-full flex items-center justify-center overflow-hidden border-4 border-white shadow-sm">
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-xl lg:text-3xl text-white font-bold">
                  {user?.name?.charAt(0)}
                </span>
              )}
            </div>

            <label
              htmlFor="avatar-upload"
              className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-all cursor-pointer"
            >
              <Edit3 className="text-white" size={24} />
              <span className="sr-only">Profil şəklini dəyiş</span>
            </label>

            <input
              id="avatar-upload"
              type="file"
              className="sr-only"
              onChange={handleAvatarChange}
              accept="image/*"
            />

            {uploading && (
              <div className="absolute inset-0 flex items-center justify-center bg-white/60 rounded-full">
                <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
              </div>
            )}
          </div>
          <div className="min-w-0 lg:text-center">
            <h2 className="text-lg lg:text-xl font-bold text-slate-900 wrap-break-word">
              {user?.name}
            </h2>
            <p className="text-sm text-gray-500 wrap-break-word">{user?.email}</p>
          </div>
        </div>

        <nav className="grid grid-cols-[auto_auto_auto] gap-1 lg:block lg:space-y-2">
          {PROFILE_TABS.map((link) => (
            <button
              key={link.id}
              onClick={() => onSelect(link.id)}
              aria-current={activeTab === link.id ? "page" : undefined}
              className={`w-full flex items-center justify-center lg:justify-start gap-3 px-1 py-2.5 lg:p-2.5 text-xs max-[360px]:text-[11px] lg:text-sm rounded-xl font-medium transition-all ${
                activeTab === link.id
                  ? "bg-blue-50 text-primary"
                  : "text-gray-500 hover:bg-gray-50"
              }`}
            >
              <div className="flex flex-col lg:flex-row items-center gap-1.5 lg:gap-3">
                <link.icon size={20} />
                <span>{link.name}</span>
              </div>
              <ChevronRight
                size={16}
                className={`max-lg:hidden ${
                  activeTab === link.id ? "opacity-100" : "opacity-30"
                }`}
              />
            </button>
          ))}
        </nav>

        {user.role === "admin" && (
          <Link
            to="/admin"
            className="mt-2 flex items-center justify-center lg:justify-start gap-3 p-2.5 text-sm rounded-xl font-medium text-gray-600 max-lg:bg-gray-50 hover:bg-gray-100 transition-all"
          >
            <ShieldCheck size={20} /> Admin panel
          </Link>
        )}

        <div className="max-lg:hidden h-px bg-gray-100 my-4"></div>

        <button
          onClick={handleLogout}
          className="max-lg:absolute max-lg:top-5 max-lg:right-2 lg:w-full flex items-center gap-3 text-sm p-2.5 rounded-xl font-medium text-red-600 hover:bg-red-50 transition-all"
        >
          <LogOut size={20} /> <span className="max-sm:sr-only">Çıxış</span>
        </button>
      </div>
    </aside>
  );
};

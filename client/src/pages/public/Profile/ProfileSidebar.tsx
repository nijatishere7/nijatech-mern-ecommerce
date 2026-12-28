// Hooks
import { useState, type ChangeEvent } from "react";

// Icons
import {
  User as UserIcon,
  Edit3,
  LogOut,
  Package,
  Settings,
  ChevronRight,
} from "lucide-react";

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
import { useNavigate } from "react-router";

// Utils
import { getErrorMessage } from "@/utils";

// Types
import type { User } from "@/types";

const TABS = [
  { id: "profile", name: "Profil Məlumatları", icon: UserIcon },
  { id: "orders", name: "Sifarişlərim", icon: Package },
  { id: "settings", name: "Tənzimləmələr", icon: Settings },
];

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
      <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
        <div className="flex flex-col items-center mb-8">
          <div className="relative group w-24 h-24 mb-4">
            <div className="w-full h-full bg-primary rounded-full flex items-center justify-center overflow-hidden border-4 border-white shadow-sm">
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-3xl text-white font-bold">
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
          <h2 className="text-xl font-bold text-slate-900">{user?.name}</h2>
          <p className="text-sm text-gray-500">{user?.email}</p>
        </div>

        <nav className="space-y-2">
          {TABS.map((link) => (
            <button
              key={link.id}
              onClick={() => onSelect(link.id)}
              aria-current={activeTab === link.id ? "page" : undefined}
              className={`w-full flex items-center gap-3 p-2.5 text-sm rounded-xl font-medium transition-all ${
                activeTab === link.id
                  ? "bg-blue-50 text-primary"
                  : "text-gray-500 hover:bg-gray-50"
              }`}
            >
              <div className="flex items-center gap-3">
                <link.icon size={20} />
                <span>{link.name}</span>
              </div>
              <ChevronRight
                size={16}
                className={
                  activeTab === link.id ? "opacity-100" : "opacity-30"
                }
              />
            </button>
          ))}

          <div className="h-px bg-gray-100 my-4"></div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 text-sm p-2 rounded-xl font-medium text-red-600 hover:bg-red-50 transition-all"
          >
            <LogOut size={20} /> Çıxış
          </button>
        </nav>
      </div>
    </aside>
  );
};

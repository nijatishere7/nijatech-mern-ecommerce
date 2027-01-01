// Hooks
import { useState, type ChangeEvent } from "react";

// Icons
import { Edit3, LogOut, ShieldCheck } from "lucide-react";

// Redux
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "@/redux/store";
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
import { formatPrice, getErrorMessage, getOrdersTotal } from "@/utils";
import { PROFILE_TABS } from "./profileTabs";

// Types
import type { Order, User } from "@/types";

const PILL =
  "min-h-11 px-2 min-[22.5rem]:px-3 md:px-4 lg:px-5.5 inline-flex items-center justify-center gap-2 max-md:grow rounded-xl text-sm font-medium transition-colors";

type ProfileHeaderProps = {
  user: User;
  orders?: Order[]; // missing until they load
  activeTab: string;
  onSelect: (tab: string) => void;
};

export const ProfileHeader = ({
  user,
  orders,
  activeTab,
  onSelect,
}: ProfileHeaderProps) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const cartItems = useSelector((state: RootState) => state.cart.items);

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

  const stats = [
    { label: "Ümumi sifariş", value: orders?.length ?? "—" },
    { label: "Səbətdə məhsul", value: cartItems.length },
    {
      label: "Ümumi Məbləğ",
      value: orders ? `${formatPrice(getOrdersTotal(orders))} AZN` : "—",
    },
  ];

  return (
    <>
      <div className="stage [--floor-at:82%] rounded-panel text-ink px-4.5 py-6.5 sm:p-8 lg:px-13 lg:py-12 flex flex-col lg:flex-row lg:flex-wrap lg:items-center justify-between gap-x-8 gap-y-5.5">
        <div className="min-w-0 flex items-center gap-3.5 lg:gap-6">
          <div className="portrait tile-arch relative group w-16 h-19 lg:w-23 lg:h-28 shrink-0 overflow-hidden flex items-center justify-center">
            {user.avatar ? (
              <img
                src={user.avatar}
                alt="Profil şəkli"
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-3xl lg:text-5xl font-medium">
                {user.name?.charAt(0)}
              </span>
            )}

            <label
              htmlFor="avatar-upload"
              className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-all cursor-pointer"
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
              <div className="absolute inset-0 flex items-center justify-center bg-white/60">
                <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
              </div>
            )}
          </div>
          <div className="min-w-0">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-medium tracking-tighter leading-none wrap-break-word">
              {user.name}
            </h1>
            <p className="mt-2 wrap-break-word">{user.email}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {stats.map(({ label, value }) => (
            <div
              key={label}
              className="grow lg:grow-0 px-4 py-3.5 lg:px-6 lg:py-4.5 bg-white/70 rounded-xl"
            >
              <p className="text-2xl lg:text-3xl font-semibold tracking-tighter whitespace-nowrap">
                {value}
              </p>
              <p className="mt-1 text-sm">{label}</p>
            </div>
          ))}
        </div>
      </div>

      <nav
        aria-label="Profil"
        className="mt-3.5 lg:mt-4.5 mb-5 sm:mb-7 lg:mb-9 flex flex-wrap gap-2"
      >
        {PROFILE_TABS.map(({ id, name }, index) => (
          <button
            key={id}
            onClick={() => onSelect(id)}
            aria-current={activeTab === id ? "page" : undefined}
            // On phones the first two fill one row and the rest the next one.
            className={`${PILL} ${index < 2 ? "max-md:basis-[45%]" : ""} ${
              activeTab === id
                ? "bg-primary text-white font-semibold"
                : "bg-white text-ink hover:text-primary"
            }`}
          >
            {name}
          </button>
        ))}

        {user.role === "admin" && (
          <Link to="/admin" className={`${PILL} bg-white text-ink hover:text-primary`}>
            <ShieldCheck size={18} className="max-md:hidden" /> Admin panel
          </Link>
        )}

        <button
          onClick={handleLogout}
          className={`${PILL} bg-white text-ink hover:text-red-700`}
        >
          <LogOut size={18} className="max-md:hidden" /> Çıxış
        </button>
      </nav>
    </>
  );
};

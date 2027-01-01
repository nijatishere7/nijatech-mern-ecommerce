// Hooks
import { useState, type ChangeEvent } from "react";

// Icons
import { Camera, LogOut, ShieldCheck, Trash2 } from "lucide-react";

// Redux
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "@/redux/store";
import { setUser } from "@/redux/slices/authSlice";
import { clearCart } from "@/redux/slices/cartSlice";
import { useRemoveAvatarMutation } from "@/redux/services/userApi";

// Axios
import API from "@/api/axios";
import { signOut } from "@/api/session";

// Toast
import toast from "react-hot-toast";

// React Router
import { Link, useNavigate } from "react-router";

// Utils
import { formatPrice, getErrorMessage, getOrdersTotal } from "@/utils";
import { confirmAction } from "@/utils/confirm";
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
  const [removeAvatar, { isLoading: isRemoving }] = useRemoveAvatarMutation();
  const isBusy = uploading || isRemoving;

  const handleAvatarChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = ""; // or choosing the same file again does nothing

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

  const handleAvatarRemove = async () => {
    const isConfirmed = await confirmAction({
      title: "Profil şəkli silinsin?",
      text: "Yerində adınızın baş hərfi görünəcək.",
      confirmText: "Bəli, sil",
      isDanger: true,
    });
    if (!isConfirmed) return;

    try {
      dispatch(setUser(await removeAvatar().unwrap()));
      toast.success("Profil şəkli silindi");
    } catch (error) {
      toast.error(getErrorMessage(error) || "Şəkil silinərkən xəta baş verdi");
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
          <div className="portrait relative group size-19 lg:size-28 shrink-0 rounded-full flex items-center justify-center">
            {user.avatar ? (
              <img
                src={user.avatar}
                alt="Profil şəkli"
                className="w-full h-full rounded-full object-cover"
              />
            ) : (
              <span className="text-3xl lg:text-5xl font-medium">
                {user.name?.charAt(0)}
              </span>
            )}

            <label
              htmlFor="avatar-upload"
              className="absolute inset-0 rounded-full group-hover:bg-primary/15 transition-colors cursor-pointer"
            >
              <span className="absolute z-10 -right-0.5 -bottom-0.5 lg:right-0 lg:bottom-0 size-7 lg:size-8 flex items-center justify-center rounded-full border-2 border-white bg-primary text-white shadow-sm group-hover:scale-110 group-has-focus-visible:ring-2 group-has-focus-visible:ring-primary transition-transform">
                <Camera className="size-3.5 lg:size-4" />
              </span>
              <span className="sr-only">Profil şəklini dəyiş</span>
            </label>

            <input
              id="avatar-upload"
              type="file"
              className="sr-only"
              disabled={isBusy}
              onChange={handleAvatarChange}
              accept="image/*"
            />

            {isBusy && (
              <div className="absolute inset-0 rounded-full flex items-center justify-center bg-white/60">
                <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
              </div>
            )}
          </div>
          <div className="min-w-0">
            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-medium tracking-tighter leading-none wrap-break-word">
              {user.name}
            </h1>
            <p className="mt-2 wrap-break-word">{user.email}</p>
            {user.avatar && (
              <button
                onClick={handleAvatarRemove}
                disabled={isBusy}
                className="-mb-2 min-h-9 inline-flex items-center gap-1.5 text-sm font-medium hover:text-red-700 disabled:opacity-50 transition-colors"
              >
                <Trash2 size={15} /> Şəkli sil
              </button>
            )}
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

// Icons
import { LogOut, ShieldCheck } from "lucide-react";

// Redux
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "@/redux/store";
import { clearCart } from "@/redux/slices/cartSlice";

// API
import { signOut } from "@/api/session";

// Toast
import toast from "react-hot-toast";

// React Router
import { Link, useNavigate } from "react-router";

// Components
import { ProfileAvatar } from "./ProfileAvatar";

// Utils
import { formatPrice, getOrdersTotal } from "@/utils";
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
          <ProfileAvatar user={user} />
          <div className="min-w-0">
            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-medium tracking-tighter leading-none wrap-break-word">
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

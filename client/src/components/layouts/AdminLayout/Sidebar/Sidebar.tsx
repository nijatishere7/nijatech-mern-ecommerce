// Icons
import {
  X, 
  Users,
  Settings,
  LayoutGrid,
  ShoppingBag,
  Grid2X2Plus,
  ShoppingCart,
  MessageCircleQuestionMark,
  type LucideIcon,
} from "lucide-react";

// React Router
import { NavLink } from "react-router";

// Redux
import { useGetCategoryCountsQuery } from "@/redux/services/productApi";

const MAIN_LINKS = [
  { to: "/admin", name: "İdarə paneli", icon: LayoutGrid },
  { to: "/admin/users", name: "İstifadəçilər", icon: Users },
  { to: "/admin/products", name: "Məhsullar", icon: ShoppingBag },
  { to: "/admin/orders", name: "Sifarişlər", icon: ShoppingCart },
];

const SYSTEM_LINKS = [
  { to: "/admin/settings", name: "Ayarlar", icon: Settings },
  {
    to: "/admin/help-center",
    name: "Yardım Mərkəzi",
    icon: MessageCircleQuestionMark,
  },
];

type SidebarLinkProps = {
  to: string;
  name: string;
  icon: LucideIcon;
  onClose: () => void;
};

const SidebarLink = ({ to, name, icon: Icon, onClose }: SidebarLinkProps) => (
  <NavLink
    to={to}
    end
    onClick={() => window.innerWidth < 1024 && onClose()} // Mobildə linkə basanda menyunu bağla
    className={({ isActive }) =>
      `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors group ${
        isActive
          ? "bg-primary/10 text-primary"
          : "text-slate-500 hover:bg-gray-100"
      }`
    }
  >
    <Icon size={22} />
    <span className="text-sm font-semibold tracking-wide">{name}</span>
  </NavLink>
);

type SidebarProps = { isOpen: boolean; onClose: () => void };

export const Sidebar = ({ isOpen, onClose }: SidebarProps) => {
  const { data: categoryCounts } = useGetCategoryCountsQuery();

  const limit = 200;
  const currentCount = Object.values(categoryCounts ?? {}).reduce(
    (sum, count) => sum + count,
    0,
  );
  const percentage = Math.min((currentCount / limit) * 100, 100);

  const barColor = percentage > 80 ? "bg-rose-500" : "bg-primary";
  const bgColor = percentage > 80 ? "bg-rose-50" : "bg-gray-50";

  return (
    <>
      <aside
        className={`
          bg-white w-60 h-full border-r border-[#e7ebf3] fixed z-60 flex-col flex
          transition-[translate,visibility] duration-300 ease-in-out
          ${isOpen ? "translate-x-0" : "-translate-x-full max-lg:invisible"}
          lg:translate-x-0
        `}
      >
        <div className="p-5 lg:p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="size-10 bg-primary rounded-lg flex items-center justify-center text-white shrink-0">
              <Grid2X2Plus size={24} />
            </div>
            <div className="whitespace-nowrap">
              <h1 className="text-base font-bold leading-none tracking-wide">
                Admin Panel
              </h1>
              <p className="text-slate-500 text-xs mt-1 font-normal tracking-wide">
                Mağazanın idarəsi
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Menyunu bağla"
            className="lg:hidden p-2.5 -mr-2.5 text-slate-500 hover:text-slate-600 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 px-4 py-4 flex flex-col gap-1 overflow-y-auto">
          {MAIN_LINKS.map((link) => (
            <SidebarLink key={link.to} {...link} onClose={onClose} />
          ))}

          <div className="mt-8 mb-2 px-3 text-[10px] uppercase tracking-widest font-bold text-slate-500">
            Sistem
          </div>

          {SYSTEM_LINKS.map((link) => (
            <SidebarLink key={link.to} {...link} onClose={onClose} />
          ))}
        </nav>

        <div className="p-4 border-t border-[#e7ebf3]">
          <div
            className={`${bgColor} rounded-xl p-4 transition-colors duration-500 ${categoryCounts ? "" : "invisible"}`}
          >
            <div className="flex justify-between items-center mb-1">
              <p className="text-[10px] font-bold text-[#0d121b] tracking-wider">
                Məhsul Portfeli
              </p>
              <span
                className={`text-[10px] font-bold ${percentage > 80 ? "text-rose-600" : "text-primary"}`}
              >
                {Math.round(percentage)}%
              </span>
            </div>

            <div className="w-full bg-gray-200 h-1.5 rounded-full overflow-hidden mb-2">
              <div
                className={`${barColor} h-full transition-all duration-700 ease-out`}
                style={{ width: `${percentage}%` }}
              ></div>
            </div>

            <div className="flex justify-between items-center">
              <p className="text-[11px] text-slate-500 font-medium whitespace-nowrap">
                {currentCount} / {limit} aktiv
              </p>
              {percentage >= 100 && (
                <div className="size-2 bg-rose-500 rounded-full animate-ping"></div>
              )}
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

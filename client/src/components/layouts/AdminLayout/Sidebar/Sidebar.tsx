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

// Hooks
import { useDialog } from "@/hooks/useDialog";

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

  const productCount = Object.values(categoryCounts ?? {}).reduce(
    (sum, count) => sum + count,
    0,
  );

  // On phones the menu covers the page. It is visible from the first moment it
  // opens (no transition), or it could not take the focus.
  const { ref, ...dialog } = useDialog(isOpen, onClose);

  return (
    <>
      <aside
        ref={ref}
        {...(isOpen && dialog)}
        aria-label="Menyu"
        className={`
          bg-white w-60 h-full outline-none border-r border-[#e7ebf3] fixed z-60 flex-col flex
          duration-300 ease-in-out
          ${isOpen ? "translate-x-0 transition-[translate]" : "-translate-x-full max-lg:invisible transition-[translate,visibility]"}
          lg:translate-x-0
        `}
      >
        <div className="p-5 lg:p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="size-10 bg-primary rounded-lg flex items-center justify-center text-white shrink-0">
              <Grid2X2Plus size={24} />
            </div>
            <div className="whitespace-nowrap">
              <p className="text-base font-bold leading-none tracking-wide">
                Admin Panel
              </p>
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

          <div className="mt-8 mb-2 px-3 text-xs uppercase tracking-widest font-bold text-slate-500">
            Sistem
          </div>

          {SYSTEM_LINKS.map((link) => (
            <SidebarLink key={link.to} {...link} onClose={onClose} />
          ))}
        </nav>

        <div className="p-4 border-t border-[#e7ebf3]">
          <div
            className={`bg-gray-50 rounded-xl p-4 flex justify-between items-center text-xs ${categoryCounts ? "" : "invisible"}`}
          >
            <p className="font-bold text-[#0d121b]">Məhsul Portfeli</p>
            <p className="text-slate-500 font-medium">{productCount} məhsul</p>
          </div>
        </div>
      </aside>
    </>
  );
};

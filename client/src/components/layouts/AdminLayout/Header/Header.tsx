// Hooks
import { useState, useEffect, useRef, type ReactNode } from "react";

// Redux
import { useSelector } from "react-redux";
import { useSearchUsersQuery } from "@/redux/services/userApi";
import { useSearchOrdersQuery } from "@/redux/services/orderApi";
import { useGetNotificationsQuery } from "@/redux/services/adminApi";
import { useSearchProductsQuery } from "@/redux/services/productApi";
import type { RootState } from "@/redux/store";
import { useListFilters } from "@/hooks/useListFilters";

// React Router
import { Link, useLocation, useNavigate } from "react-router";

// Icons
import {
  Bell,
  Clock,
  Search,
  LogOut,
  ShoppingCart,
  User as UserIcon,
} from "lucide-react";

// Components
import { ProductImage, UserPhoto } from "@/components/shared";

// Utils
import {
  ROLE_LABELS,
  describeNotification,
  formatOrderCode,
  formatPrice,
} from "@/utils";

// The children are shown at the start, before the search.
export const Header = ({ children }: { children?: ReactNode }) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const searchRef = useRef<HTMLDivElement>(null);
  const bellRef = useRef<HTMLDivElement>(null);

  const { user: currentUser } = useSelector((state: RootState) => state.auth);

  const { filters, searchText, setSearch, reset } = useListFilters();

  const [isBellOpen, setIsBellOpen] = useState(false);

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const { data: notificationData, isError: haveNotificationsFailed } =
    useGetNotificationsQuery(1, { pollingInterval: 15000 });

  const notifications = (notificationData?.notifications ?? [])
    .slice(0, 3)
    .map((notification) => ({
      ...notification,
      ...describeNotification(notification),
    }));

  // The dot shows only for entries that came after the last look at the list.
  const seenKey = `notificationsSeen_${currentUser?._id}`;
  const newest = notifications[0]?.createdAt;
  const isLooking = isBellOpen || pathname === "/admin/notifications";
  const hasNew =
    !isLooking &&
    newest !== undefined &&
    newest > (localStorage.getItem(seenKey) ?? "");

  useEffect(() => {
    if (isLooking && newest) localStorage.setItem(seenKey, newest);
  }, [isLooking, newest, seenKey]);

  const isTooShort = (filters.search ?? "").trim().length < 2;

  const { currentData: productData, isError: haveProductsFailed } =
    useSearchProductsQuery(filters, { skip: isTooShort });
  const { currentData: userData, isError: haveUsersFailed } =
    useSearchUsersQuery(filters, { skip: isTooShort });
  const { currentData: orderData, isError: haveOrdersFailed } =
    useSearchOrdersQuery(filters, { skip: isTooShort });

  const products = productData?.products ?? [];
  const users = userData?.users ?? [];
  const orders = orderData?.orders ?? [];

  const isSearched = Boolean(productData && userData && orderData);

  const hasFailed = haveProductsFailed || haveUsersFailed || haveOrdersFailed;

  const handleSearch = (text: string) => {
    setSearch(text);
    setIsDropdownOpen(text.trim().length > 1);
  };

  const openResult = (list: string, search: string) => {
    navigate(`/admin/${list}?${new URLSearchParams({ search })}`);
    setIsDropdownOpen(false);
    reset();
  };

  useEffect(() => {
    const close = (e: MouseEvent) => {
      const target = e.target as Node;
      if (searchRef.current && !searchRef.current.contains(target))
        setIsDropdownOpen(false);
      if (bellRef.current && !bellRef.current.contains(target))
        setIsBellOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const hasResults =
    products.length > 0 || users.length > 0 || orders.length > 0;

  return (
    <header className="h-16 border-b border-gray-200 bg-white/80 backdrop-blur-md sticky top-0 z-50 px-4 sm:px-8 flex items-center justify-between gap-2 sm:gap-4">
      {children}
      <div className="flex items-center gap-4 flex-1" ref={searchRef}>
        <div className="relative max-w-md w-full">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
          />
          <input
            type="text"
            aria-label="Paneldə axtar"
            value={searchText}
            onChange={(e) => handleSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-100 border-none rounded-lg text-base sm:text-sm outline-none focus:ring-2 focus:ring-primary/40"
            placeholder={
              window.innerWidth < 640
                ? "Axtar..."
                : "Məhsul, istifadəçi və ya sifariş..."
            }
          />

          {isDropdownOpen && (hasResults || isSearched || hasFailed) && (
            <div className="fixed top-16 inset-x-4 sm:absolute sm:top-full sm:inset-x-auto sm:left-0 mt-2 sm:w-full bg-white border border-gray-100 rounded-xl shadow-2xl max-h-110 overflow-y-auto z-50 py-2">
              {products.length > 0 && (
                <div className="mb-2">
                  <div className="px-4 py-1 text-xs font-bold text-slate-500">
                    Məhsullar
                  </div>
                  {products.slice(0, 5).map((p) => (
                    <button
                      key={p._id}
                      onClick={() => openResult("products", p.title)}
                      className="w-full flex items-center gap-3 px-4 py-2 hover:bg-slate-50 text-left transition-colors"
                    >
                      <div className="size-10 rounded-lg bg-slate-100 border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center">
                        <ProductImage
                          src={p.images?.[0]}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-sm font-medium text-slate-700 truncate">
                          {p.title}
                        </span>
                        <span className="text-xs text-slate-500 font-bold">
                          {formatPrice(p.price)} AZN
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {users.length > 0 && (
                <div className="mb-2 border-t border-slate-50 pt-2">
                  <div className="px-4 py-1 text-xs font-bold text-slate-500">
                    İstifadəçilər
                  </div>
                  {users.slice(0, 5).map((u) => (
                    <button
                      key={u._id}
                      onClick={() => openResult("users", u.email)}
                      className="w-full flex items-center gap-3 px-4 py-2 hover:bg-slate-50 text-left transition-colors"
                    >
                      <div className="size-10 rounded-full bg-tint overflow-hidden shrink-0 flex items-center justify-center">
                        <UserPhoto
                          src={u.avatar}
                          fallback={
                            <span className="text-xs font-bold text-ink">
                              {u.name?.charAt(0).toUpperCase()}
                            </span>
                          }
                        />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-sm font-medium text-slate-700 truncate">
                          {u.name}
                        </span>
                        <span className="text-xs text-slate-500 truncate">
                          {u.email}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {orders.length > 0 && (
                <div className="mb-2 border-t border-slate-50 pt-2">
                  <div className="px-4 py-1 text-xs font-bold text-slate-500">
                    Sifarişlər
                  </div>
                  {orders.slice(0, 5).map((o) => (
                    <button
                      key={o._id}
                      onClick={() => openResult("orders", o._id)}
                      className="w-full flex items-center gap-3 px-4 py-2 hover:bg-slate-50 text-left transition-colors"
                    >
                      <div className="size-10 rounded-lg bg-tint flex items-center justify-center shrink-0">
                        <ShoppingCart size={18} className="text-ink" />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-sm font-medium text-slate-700">
                          Sifariş {formatOrderCode(o._id)}
                        </span>
                        <span className="text-xs text-slate-500 font-bold">
                          {o.user?.name || "Silinmiş hesab"}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {(hasFailed || !hasResults) && (
                <div className="px-4 py-6 text-center">
                  <p className="text-sm text-slate-500">
                    {hasFailed
                      ? "Axtarış tam alınmadı. Bir az sonra yenidən yoxlayın."
                      : "Uyğun nəticə tapılmadı"}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1 sm:gap-3">
        <div className="sm:relative" ref={bellRef}>
          <button
            onClick={() => setIsBellOpen(!isBellOpen)}
            aria-label="Bildirişlər"
            aria-expanded={isBellOpen}
            className={`p-2 max-md:p-2.5 rounded-lg transition-colors relative group ${isBellOpen ? "bg-gray-100" : "hover:bg-gray-100"}`}
          >
            <Bell
              className={`${isBellOpen ? "text-primary" : "text-slate-500"} group-hover:text-primary transition-colors`}
              size={24}
            />
            {hasNew && (
              <span className="absolute top-2 right-2 max-md:top-2.5 max-md:right-2.5 size-2 bg-red-500 rounded-full border-2 border-white"></span>
            )}
          </button>

          {isBellOpen && (
            <div className="absolute top-full inset-x-4 sm:left-auto sm:right-0 mt-2 sm:w-80 bg-white border border-gray-100 rounded-xl shadow-2xl z-50 overflow-hidden">
              <div className="px-4 py-3 border-b border-gray-50 bg-slate-50/50">
                <span className="text-sm font-bold text-slate-700">
                  Bildirişlər
                </span>
              </div>
              <div className="max-h-80 overflow-y-auto">
                {notifications.length > 0 ? (
                  notifications.map((n) => (
                    <button
                      key={n._id}
                      onClick={() => {
                        navigate(n.link);
                        setIsBellOpen(false);
                      }}
                      className="w-full text-left px-4 py-3 hover:bg-slate-50 cursor-pointer transition-colors border-b border-gray-50 last:border-0"
                    >
                      <div className="flex gap-3">
                        <div
                          className="size-8 rounded-full shrink-0 flex items-center justify-center bg-tint text-ink"
                        >
                          {n.type === "order" ? (
                            <ShoppingCart size={14} />
                          ) : (
                            <UserIcon size={14} />
                          )}
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="text-xs font-bold text-slate-700">
                            {n.title}
                          </span>
                          <p className="text-xs text-slate-500 line-clamp-2 mt-0.5">
                            {n.desc}
                          </p>
                          <div className="flex items-center gap-1 mt-1.5 text-slate-500">
                            <Clock size={10} />
                            <span className="text-xs font-medium">
                              {n.time}
                            </span>
                          </div>
                        </div>
                      </div>
                    </button>
                  ))
                ) : (
                  <div className="px-4 py-10 text-center text-sm text-slate-500">
                    {haveNotificationsFailed
                      ? "Bildirişləri yükləmək mümkün olmadı"
                      : "Yeni bildiriş yoxdur"}
                  </div>
                )}
              </div>
              <button
                onClick={() => {
                  navigate("/admin/notifications");
                  setIsBellOpen(false);
                }}
                className="w-full py-2.5 text-center text-xs font-bold text-primary hover:bg-slate-50 border-t border-gray-50 transition-colors"
              >
                Hamısına bax
              </button>
            </div>
          )}
        </div>

        <div className="max-sm:hidden h-8 w-px bg-gray-200 mx-1"></div>
        {/* On phones the menu leads to the settings. */}
        <div className="max-sm:hidden flex items-center gap-3 ml-2">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-bold text-ink">
              {currentUser?.name}
            </p>
            <p className="text-xs text-slate-500">
              {currentUser && ROLE_LABELS[currentUser.role]}
            </p>
          </div>
          <button
            onClick={() => {
              navigate(`/admin/settings`);
              setIsDropdownOpen(false);
            }}
            aria-label="Ayarlar"
            className="p-1.5 hover:bg-slate-100 rounded-full transition-colors cursor-pointer"
          >
            <div
              className="size-9 rounded-full bg-primary text-white flex items-center justify-center font-bold shadow-sm overflow-hidden"
              style={
                currentUser?.avatar
                  ? {
                      backgroundImage: `url(${currentUser.avatar})`,
                      backgroundSize: "cover",
                    }
                  : {}
              }
            >
              {!currentUser?.avatar &&
                currentUser?.name?.charAt(0).toUpperCase()}
            </div>
          </button>
        </div>
        {/* Keeps the login. Signing out is on the profile page. */}
        <Link
          to="/profile"
          aria-label="Admin paneldən çıx"
          title="Admin paneldən çıx"
          className="p-2.5 max-md:p-3 hover:text-primary transition-colors"
        >
          <LogOut size={22} />
        </Link>
      </div>
    </header>
  );
};

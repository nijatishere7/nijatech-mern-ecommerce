// Hooks
import { useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import { useDialog } from "@/hooks/useDialog";

// Redux
import { useSelector } from "react-redux";
import type { RootState } from "@/redux/store";

// Icons
import {
  Heart,
  User,
  ShoppingCart,
  Search,
  Menu,
  X,
  ArrowRight,
} from "lucide-react";

// React Router
import { Link, useNavigate, useLocation } from "react-router";

// Utils
import { CATEGORY_LABELS } from "@/utils";

// Components
import { Header } from "./Header";

export const Navbar = () => {
  const navigate = useNavigate();

  const { search: currentSearch, pathname } = useLocation();

  const [searchValue, setSearchValue] = useState("");

  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const [isSearchOpen, setIsSearchOpen] = useState(false); // on phones
  const searchButton = useRef<HTMLButtonElement>(null);

  const cartItems = useSelector((state: RootState) => state.cart.items);

  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);

  const wishlistCount = useSelector((state: RootState) => state.wishlist.items.length);

  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);

  const menu = useDialog(isMenuOpen, () => setIsMenuOpen(false));

  // The menu and the search close when another page opens, also with the back
  // button.
  const address = pathname + currentSearch;
  const [lastAddress, setLastAddress] = useState(address);
  if (address !== lastAddress) {
    setLastAddress(address);
    setIsMenuOpen(false);
    setIsSearchOpen(false);
  }

  const navLinks = [
    "Laptops",
    "Monitors",
    "Keyboards",
    "Mouses",
    "Headphones",
  ].map((category) => ({
    name: CATEGORY_LABELS[category],
    path: `/products?category=${category}`,
  }));

  const handleSearch = (e: KeyboardEvent | MouseEvent) => {
    const isSubmit = "key" in e ? e.key === "Enter" : e.type === "click";
    if (isSubmit && searchValue.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchValue.trim())}`);
      setSearchValue("");
      setIsSearchOpen(false);
    }
  };

  const handlePhoneSearchKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      setIsSearchOpen(false);
      searchButton.current?.focus();
    }
  };

  return (
    <>
      <div className="border-b border-gray-200 sticky top-0 z-100 shadow-md">
        <Header />
        <div className="bg-white h-20 flex items-center justify-between">
          <div className="max-w-7xl w-full px-4 sm:px-6 lg:px-8 mx-auto flex items-center justify-between gap-2 sm:gap-4 lg:gap-6">
            <div className="flex items-center">
              <Link
                to="/"
                onClick={() => setIsMenuOpen(false)}
                className="py-1.5"
              >
                <span className="font-semibold text-2xl sm:text-3xl">Nijatech</span>
                <span className="font-semibold text-2xl sm:text-3xl text-green-600">.</span>
              </Link>
            </div>

            <div className="items-center gap-5 text-[14px] font-medium hidden xl:flex">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`relative group transition-all duration-300 ${
                    currentSearch.includes(link.path.split("?")[1])
                      ? "text-primary"
                      : "text-gray-600 hover:text-primary"
                  }`}
                >
                  {link.name}
                  <span
                    className={`absolute bottom-0 left-0 h-0.5 bg-primary transition-all duration-300 ${
                      currentSearch.includes(link.path.split("?")[1])
                        ? "w-full"
                        : "w-0 group-hover:w-full"
                    }`}
                  ></span>
                </Link>
              ))}
              <Link
                to="/products?discount=true"
                className="relative group mr-2 text-gray-600 hover:text-red-600 transition-all"
              >
                Endirimlər
                <span className="absolute -top-1 -right-4 flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                </span>
              </Link>
            </div>

            <div className="flex flex-1 items-center justify-end gap-4">
              <div className="flex-1 max-w-64 px-3 border border-gray-200 bg-gray-50 focus-within:ring-2 focus-within:ring-primary/40 rounded-lg hidden md:flex items-center text-[14px] gap-2.5 h-10">
                <Search className="text-gray-500 shrink-0" size={18} />
                <input
                  type="text"
                  placeholder="Axtar..."
                  aria-label="Məhsul axtar"
                  className="outline-none bg-transparent w-full min-w-0 text-base xl:text-sm"
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  onKeyDown={handleSearch}
                />
              </div>

              <div className="flex items-center sm:gap-2">
                <button
                  ref={searchButton}
                  onClick={() => setIsSearchOpen(!isSearchOpen)}
                  aria-label="Axtarış"
                  aria-expanded={isSearchOpen}
                  className="md:hidden p-2 text-slate-700 hover:text-primary hover:bg-gray-100 rounded-full transition-colors"
                >
                  {isSearchOpen ? <X size={24} /> : <Search size={24} />}
                </button>

                <Link
                  to="/wishlist"
                  aria-label={`İstək siyahısı, ${wishlistCount} məhsul`}
                  className="relative hidden sm:block p-2"
                >
                  <Heart className="hover:text-red-500 transition-all duration-200" />
                  {wishlistCount > 0 && (
                    <span className="absolute top-0 right-0.5 bg-red-600 text-white text-xs rounded-full h-4.5 min-w-4.5 px-1 flex items-center justify-center">
                      {wishlistCount}
                    </span>
                  )}
                </Link>

                <Link
                  to="/cart"
                  aria-label={`Səbət, ${cartCount} məhsul`}
                  className="relative p-2"
                >
                  <ShoppingCart className="hover:text-primary transition-all duration-200" />
                  {cartCount > 0 && (
                    <span className="absolute top-0 right-0.5 bg-primary text-white text-xs rounded-full h-4.5 min-w-4.5 px-1 flex items-center justify-center">
                      {cartCount}
                    </span>
                  )}
                </Link>

                {isAuthenticated ? (
                  <Link
                    to="/profile"
                    aria-label="Profil"
                    className="flex items-center justify-center gap-2 group max-sm:size-10 sm:mx-2 sm:pl-2 sm:pr-3 sm:py-1 bg-gray-50 rounded-full hover:bg-blue-100 transition-all duration-300"
                  >
                    <span className="hidden sm:block text-xs font-bold text-slate-700 ml-1">
                      {user?.name.split(" ")[0]}
                    </span>

                    <div className="w-9 h-9 bg-primary rounded-full flex items-center justify-center text-white font-bold text-xs shadow-md shadow-blue-100 overflow-hidden">
                      {user?.avatar ? (
                        <img
                          src={user.avatar}
                          alt={user.name}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                        />
                      ) : (
                        <span>{user?.name?.charAt(0).toUpperCase()}</span>
                      )}
                    </div>
                  </Link>
                ) : (
                  <Link
                    to="/auth"
                    aria-label="Giriş"
                    className="p-2 text-slate-700 hover:text-primary hover:bg-gray-100 rounded-full transition-all"
                  >
                    <User size={24} />
                  </Link>
                )}

                <button
                  aria-label="Menyunu aç"
                  aria-expanded={isMenuOpen}
                  className="xl:hidden p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  onClick={() => setIsMenuOpen(true)}
                >
                  <Menu size={28} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {isSearchOpen && (
          <div
            onKeyDown={handlePhoneSearchKey}
            className="md:hidden absolute top-full inset-x-0 p-4 bg-white border-t border-gray-200 shadow-md"
          >
            <div className="relative">
              <input
                type="text"
                autoFocus
                enterKeyHint="search"
                placeholder="Məhsul axtar..."
                aria-label="Məhsul axtar"
                className="w-full bg-gray-100 rounded-xl px-4 py-3 pr-14 outline-none focus:ring-2 focus:ring-primary transition-all"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                onKeyDown={handleSearch}
              />
              <button
                onClick={handleSearch}
                aria-label="Axtar"
                className="absolute right-1 top-1/2 -translate-y-1/2 size-10 flex items-center justify-center bg-primary text-white rounded-lg"
              >
                <Search size={18} />
              </button>
            </div>
          </div>
        )}
      </div>

      <div
        inert={!isMenuOpen}
        className="fixed inset-0 z-200 overflow-hidden"
      >
        <div
          className={`absolute inset-0 bg-black/50 transition-opacity duration-300 ${isMenuOpen ? "opacity-100" : "opacity-0"}`}
          onClick={() => setIsMenuOpen(false)}
        />

        <div
          {...menu}
          aria-label="Menyu"
          className={`absolute right-0 top-0 h-full w-full md:w-100 bg-white outline-none transition duration-300 transform ${isMenuOpen ? "translate-x-0 shadow-2xl" : "translate-x-full"}`}
        >
          <div className="flex flex-col h-full">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <span className="text-xl font-bold">Menyu</span>
              <button
                onClick={() => setIsMenuOpen(false)}
                aria-label="Menyunu bağla"
                className="p-2 hover:bg-gray-100 rounded-full"
              >
                <X size={24} />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto p-6 space-y-2">
              <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4">
                Kateqoriyalar
              </p>
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-blue-50 hover:text-primary transition-all font-semibold"
                >
                  {link.name}
                  <ArrowRight
                    size={18}
                    className="opacity-0 group-hover:opacity-100"
                  />
                </Link>
              ))}
              <Link
                to="/products?discount=true"
                className="flex items-center justify-between p-4 bg-red-50 text-red-600 rounded-xl font-bold"
              >
                Endirimlər
                <span className="flex h-2 w-2 rounded-full bg-red-600 animate-pulse"></span>
              </Link>
            </nav>

            <div className="p-6 border-t border-gray-100 bg-gray-50 grid grid-cols-2 gap-4">
              <Link
                to="/wishlist"
                className="flex flex-col items-center justify-center p-4 bg-white rounded-2xl border border-gray-100 gap-2"
              >
                <Heart size={20} className="text-red-500" />
                <span className="text-xs font-bold">İstəklər</span>
              </Link>
              <Link
                to="/profile"
                className="flex flex-col items-center justify-center p-4 bg-white rounded-2xl border border-gray-100 gap-2 overflow-hidden"
                onClick={() => setIsMenuOpen(false)}
              >
                {isAuthenticated && user?.avatar ? (
                  <img
                    src={user.avatar}
                    className="w-6 h-6 rounded-full object-cover"
                    alt=""
                  />
                ) : (
                  <User size={20} className="text-primary" />
                )}
                <span className="text-xs font-bold">
                  {isAuthenticated ? "Profil" : "Giriş"}
                </span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

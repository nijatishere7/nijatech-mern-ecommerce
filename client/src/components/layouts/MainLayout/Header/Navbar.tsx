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

  // Only the page that is open has a coloured pill.
  const getPillClass = (path: string) =>
    `px-3 py-2.5 rounded-full transition-colors ${
      currentSearch.includes(path.split("?")[1])
        ? "bg-page font-semibold text-ink"
        : "text-ink hover:bg-page"
    }`;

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
      <div className="sticky top-3 z-100 my-3 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white h-16 rounded-panel shadow-sm flex items-center">
          <div className="w-full pl-5 pr-2.5 sm:pl-6 flex items-center justify-between gap-2 sm:gap-4">
            <div className="flex items-center">
              <Link
                to="/"
                onClick={() => setIsMenuOpen(false)}
                className="py-1.5"
              >
                <span className="font-semibold text-2xl tracking-tighter">Nijatech</span>
                <span className="font-semibold text-2xl text-green-600">.</span>
              </Link>
            </div>

            <div className="items-center text-[15px] font-medium hidden xl:flex">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={getPillClass(link.path)}
                >
                  {link.name}
                </Link>
              ))}
              <Link
                to="/products?discount=true"
                className={getPillClass("/products?discount=true")}
              >
                Endirimlər
              </Link>
            </div>

            <div className="flex flex-1 items-center justify-end gap-4">
              <div className="flex-1 max-w-64 px-4 bg-page focus-within:ring-2 focus-within:ring-primary/40 rounded-full hidden md:flex items-center gap-2.5 h-11">
                <Search className="text-muted shrink-0" size={18} />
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
                  className="md:hidden size-11 flex items-center justify-center text-ink hover:text-primary hover:bg-page rounded-full transition-colors"
                >
                  {isSearchOpen ? <X size={24} /> : <Search size={24} />}
                </button>

                <Link
                  to="/wishlist"
                  aria-label={`İstək siyahısı, ${wishlistCount} məhsul`}
                  className="relative hidden size-11 sm:flex items-center justify-center"
                >
                  <Heart className="hover:text-red-500 transition-all duration-200" />
                  {wishlistCount > 0 && (
                    <span className="absolute top-1 right-0.5 bg-red-600 text-white text-xs rounded-full h-4.5 min-w-4.5 px-1 flex items-center justify-center">
                      {wishlistCount}
                    </span>
                  )}
                </Link>

                <Link
                  to="/cart"
                  aria-label={`Səbət, ${cartCount} məhsul`}
                  className="relative size-11 flex items-center justify-center"
                >
                  <ShoppingCart className="hover:text-primary transition-all duration-200" />
                  {cartCount > 0 && (
                    <span className="absolute top-1 right-0.5 bg-primary text-white text-xs rounded-full h-4.5 min-w-4.5 px-1 flex items-center justify-center">
                      {cartCount}
                    </span>
                  )}
                </Link>

                {isAuthenticated ? (
                  <Link
                    to="/profile"
                    aria-label="Profil"
                    className="flex items-center justify-center gap-2 group max-sm:size-11 sm:mx-2 sm:h-11 sm:pl-3 sm:pr-1 sm:bg-page rounded-full hover:bg-tint transition-all duration-300"
                  >
                    <span className="hidden sm:block max-w-28 truncate text-xs font-semibold text-ink">
                      {user?.name.split(" ")[0]}
                    </span>

                    <div className="w-9 h-9 bg-primary rounded-full flex items-center justify-center text-white font-bold text-xs overflow-hidden">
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
                    className="size-11 flex items-center justify-center text-ink hover:text-primary hover:bg-page rounded-full transition-colors"
                  >
                    <User size={24} />
                  </Link>
                )}

                <button
                  aria-label="Menyunu aç"
                  aria-expanded={isMenuOpen}
                  className="xl:hidden size-11 flex items-center justify-center hover:bg-page rounded-full transition-colors"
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
            className="md:hidden absolute top-full inset-x-4 sm:inset-x-6 mt-2 p-2 bg-white rounded-2xl shadow-md"
          >
            <div className="relative">
              <input
                type="text"
                autoFocus
                enterKeyHint="search"
                placeholder="Məhsul axtar..."
                aria-label="Məhsul axtar"
                className="w-full bg-page rounded-xl px-5 py-3 pr-14 outline-none focus:ring-2 focus:ring-primary transition-all"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                onKeyDown={handleSearch}
              />
              <button
                onClick={handleSearch}
                aria-label="Axtar"
                className="absolute right-1 top-1/2 -translate-y-1/2 size-11 flex items-center justify-center bg-primary text-white rounded-full"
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
            <div className="flex items-center justify-between py-4 pl-6 pr-4 border-b border-line">
              <span className="text-2xl font-medium tracking-tighter">Menyu</span>
              <button
                onClick={() => setIsMenuOpen(false)}
                aria-label="Menyunu bağla"
                className="size-11 flex items-center justify-center bg-page hover:text-primary rounded-full transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-2">
              <p className="mb-3 px-2 text-sm font-semibold text-muted">
                Kateqoriyalar
              </p>
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className="flex items-center justify-between px-5 py-4 bg-page rounded-xl hover:bg-tint hover:text-primary transition-colors font-semibold"
                >
                  {link.name}
                  <ArrowRight size={18} className="text-muted" />
                </Link>
              ))}
              <Link
                to="/products?discount=true"
                className="block px-5 py-4 bg-red-50 text-red-700 rounded-xl font-semibold"
              >
                Endirimlər
              </Link>
            </nav>

            <div className="p-4 sm:p-6 bg-page grid grid-cols-2 gap-2.5">
              <Link
                to="/wishlist"
                className="flex flex-col items-center justify-center p-4 bg-white rounded-2xl gap-2"
              >
                <Heart size={20} className="text-red-500" />
                <span className="text-sm font-semibold">İstəklər</span>
              </Link>
              <Link
                to="/profile"
                className="flex flex-col items-center justify-center p-4 bg-white rounded-2xl gap-2 overflow-hidden"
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
                <span className="text-sm font-semibold">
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

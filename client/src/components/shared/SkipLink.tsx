// The first link of a page. It shows when a keyboard reaches it, and jumps over
// the menu.
export const SkipLink = () => (
  <a
    href="#main"
    onClick={(e) => {
      e.preventDefault(); // the address stays the same
      document.getElementById("main")?.focus();
    }}
    className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-300 focus:px-4 focus:py-3 focus:bg-white focus:text-primary focus:font-semibold focus:rounded-xl focus:shadow-lg"
  >
    Əsas məzmuna keç
  </a>
);

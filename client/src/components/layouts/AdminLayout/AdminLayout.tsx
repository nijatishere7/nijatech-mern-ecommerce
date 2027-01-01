// Hooks
import { Suspense, useState } from "react";

// React Router
import { Outlet, useLocation } from "react-router";

// Components
import { Header } from "./Header/Header";
import { Sidebar } from "./Sidebar/Sidebar";
import { Loading, SkipLink, Toasts } from "@/components/shared";

// Icons
import { Menu } from "lucide-react";

export const AdminLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const { key, pathname, search } = useLocation();

  return (
    <div className="admin-panel flex min-h-screen relative">
      <SkipLink />
      <Toasts position="top-right" top={72} />

      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-55 lg:hidden transition-opacity"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0 lg:ml-60">
        <Header>
          <button
            onClick={() => setIsSidebarOpen(true)}
            aria-label="Menyunu aç"
            aria-expanded={isSidebarOpen}
            className="lg:hidden -ml-2.5 p-2.5 text-slate-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <Menu size={24} />
          </button>
        </Header>

        <main
          id="main"
          tabIndex={-1}
          className="flex-1 p-4 md:p-6 overflow-x-hidden outline-none"
        >
          <Suspense fallback={<Loading />}>
            {/* A search from the header starts its list afresh. */}
            <Outlet key={search ? key : pathname} />
          </Suspense>
        </main>
      </div>
    </div>
  );
};

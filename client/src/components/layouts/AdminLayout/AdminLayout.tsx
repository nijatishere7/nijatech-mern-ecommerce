// Hooks
import { Suspense, useState } from "react";

// React Router
import { Outlet, useLocation } from "react-router";

// Components
import { Header } from "./Header/Header";
import { Sidebar } from "./Sidebar/Sidebar";
import { Loading, Toasts } from "@/components/shared";

// Icons
import { Menu, X } from "lucide-react";

export const AdminLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const { key, pathname, search } = useLocation();

  return (
    <div className="flex min-h-screen bg-gray-100 relative">
      <Toasts position="top-right" top={72} />

      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden transition-opacity"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0 lg:ml-60">
        <div className="lg:hidden fixed bottom-6 right-6 z-50">
          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            aria-label={isSidebarOpen ? "Menyunu bağla" : "Menyunu aç"}
            aria-expanded={isSidebarOpen}
            className="p-4 bg-primary text-white rounded-full shadow-2xl hover:bg-primary-dark transition-all active:scale-95"
          >
            {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        <Header />

        <main className="flex-1 p-4 md:p-6 overflow-x-hidden">
          <Suspense fallback={<Loading />}>
            {/* A search from the header starts its list afresh. */}
            <Outlet key={search ? key : pathname} />
          </Suspense>
        </main>
      </div>
    </div>
  );
};

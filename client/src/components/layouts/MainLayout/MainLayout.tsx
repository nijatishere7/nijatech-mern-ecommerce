// React
import { Suspense } from "react";

// React Router
import { Outlet } from "react-router";

// Components
import { Navbar } from "./Header/Navbar";
import { Footer } from "./Footer/Footer";
import { Loading, Toasts } from "@/components/shared";

export const MainLayout = () => {
  return (
    <>
      <Toasts position="top-center" top={128} />
      <Navbar />
      {/* As high as the screen, so the footer doesn't jump during loading. */}
      <main className="min-h-screen">
        <Suspense fallback={<Loading />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </>
  );
};

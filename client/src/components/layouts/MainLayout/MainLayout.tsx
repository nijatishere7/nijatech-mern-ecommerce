// React
import { Suspense } from "react";

// React Router
import { Outlet } from "react-router";

// Components
import { Navbar } from "./Header/Navbar";
import { Footer } from "./Footer/Footer";
import { Loading, SkipLink, Toasts } from "@/components/shared";

export const MainLayout = () => {
  return (
    <>
      <SkipLink />
      <Toasts position="top-center" top={128} />
      <Navbar />
      {/* As high as the screen, so the footer doesn't jump during loading. */}
      <main id="main" tabIndex={-1} className="min-h-screen outline-none">
        <Suspense fallback={<Loading />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </>
  );
};

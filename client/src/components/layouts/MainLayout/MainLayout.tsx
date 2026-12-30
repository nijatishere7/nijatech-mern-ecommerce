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
    // The page takes the space that is left, so the footer never floats above
    // the bottom of the screen.
    <div className="min-h-screen flex flex-col">
      <SkipLink />
      <Toasts position="top-center" top={88} />
      <Navbar />
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        <Suspense
          fallback={
            // As high as the screen, so the footer doesn't jump.
            <div className="min-h-screen">
              <Loading />
            </div>
          }
        >
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
};

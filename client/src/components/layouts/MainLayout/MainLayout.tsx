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
      <main>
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
    </>
  );
};

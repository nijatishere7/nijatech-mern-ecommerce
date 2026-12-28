// React
import { Suspense } from "react";

// React Router
import { Outlet } from "react-router";

// Toaster
import { Toaster } from "react-hot-toast";

// Components
import { Navbar } from "./Header/Navbar";
import { Footer } from "./Footer/Footer";
import { Loading } from "@/components/shared";

export const MainLayout = () => {
  return (
    <>
      <Toaster position="top-center" reverseOrder={false} />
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

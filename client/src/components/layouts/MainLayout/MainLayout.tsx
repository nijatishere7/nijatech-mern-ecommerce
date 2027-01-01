// React
import { Suspense } from "react";

// React Router
import { Outlet, useMatch } from "react-router";

// Components
import { Navbar } from "./Header/Navbar";
import { Footer } from "./Footer/Footer";
import { Loading, SkipLink, Toasts } from "@/components/shared";

export const MainLayout = () => {
  // On phones the login page has no footer and fills just the visible screen,
  // so the browser's bottom bar never covers half of the footer.
  const isAuth = useMatch("/auth");

  return (
    // The page takes the space that is left, so the footer never floats above
    // the bottom of the screen.
    <div
      className={`min-h-screen flex flex-col ${isAuth ? "max-sm:min-h-dvh max-sm:[&>footer]:hidden" : ""}`}
    >
      <SkipLink />
      <Toasts position="top-center" top={88} />
      <Navbar />
      <main
        id="main"
        tabIndex={-1}
        className={`flex-1 outline-none ${isAuth ? "max-sm:grid" : ""}`}
      >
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

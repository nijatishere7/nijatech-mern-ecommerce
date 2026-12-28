// React
import { Suspense } from "react";

// React Router
import { Route, Routes, BrowserRouter } from "react-router";

// Routers
import { AdminRouter } from "./pages";
import { PublicRouter } from "./PublicRouter";

// Components
import { Loading } from "@/components/shared";

// Utils
import { ScrollToTop } from "@/utils";

export const AppRouter = () => {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Suspense fallback={<Loading />}>
        <Routes>
          <Route path="/*" element={<PublicRouter />} />
          <Route path="/admin/*" element={<AdminRouter />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
};

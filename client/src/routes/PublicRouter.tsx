// React Router
import { Route, Routes } from "react-router";

// Layouts
import { MainLayout } from "@/components/layouts/MainLayout/MainLayout";

// Pages
import { publicPages } from "./pages";

export const PublicRouter = () => {
  return (
    <Routes>
      <Route path="/" element={<MainLayout />}>
        {publicPages.map((page) => (
          <Route key={page.path} path={page.path} element={<page.Page />} />
        ))}
      </Route>
    </Routes>
  );
};

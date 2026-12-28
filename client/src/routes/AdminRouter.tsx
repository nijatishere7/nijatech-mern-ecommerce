// React router
import { Route, Routes, Navigate, useLocation } from "react-router";

// Redux
import { useSelector } from "react-redux";
import type { RootState } from "@/redux/store";

// Layout
import { AdminLayout } from "@/components/layouts/AdminLayout/AdminLayout";

// Utils
import { lazyPage } from "@/utils";

// Pages
const NotFoundPage = lazyPage(() => import("@/pages/NotFound"), "NotFoundPage");
const Dashboard = lazyPage(
  () => import("@/pages/admin/Dashboard"),
  "Dashboard",
);
const UsersPage = lazyPage(
  () => import("@/pages/admin/Users/Users"),
  "UsersPage",
);
const OrdersPage = lazyPage(
  () => import("@/pages/admin/Orders/Orders"),
  "OrdersPage",
);
const ProductsPage = lazyPage(
  () => import("@/pages/admin/Products/Products"),
  "ProductsPage",
);
const SettingsPage = lazyPage(
  () => import("@/pages/admin/Settings/Settings"),
  "SettingsPage",
);
const HelpCenterPage = lazyPage(
  () => import("@/pages/admin/HelpCenter/HelpCenter"),
  "HelpCenterPage",
);
const NotificationsPage = lazyPage(
  () => import("@/pages/admin/Notifications/Notifications"),
  "NotificationsPage",
);

export const AdminRouter = () => {
  const { user, isAuthenticated } = useSelector((state: RootState) => state.auth);

  const { pathname, search } = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/auth" replace state={{ from: pathname + search }} />;
  }

  if (user?.role !== "admin") return <Navigate to="/" replace />;

  return (
    <Routes>
      <Route element={<AdminLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="users" element={<UsersPage />} />
        <Route path="orders" element={<OrdersPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="products" element={<ProductsPage />} />
        <Route path="help-center" element={<HelpCenterPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
};

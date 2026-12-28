// React Router
import { matchPath } from "react-router";

// Utils
import { lazyPage } from "@/utils";

export const AdminRouter = lazyPage(
  () => import("./AdminRouter"),
  "AdminRouter",
);

export const publicPages = [
  {
    path: "/",
    Page: lazyPage(() => import("@/pages/public/Home/HomePage"), "HomePage"),
  },
  {
    path: "/faq",
    Page: lazyPage(() => import("@/pages/public/Faq"), "FaqPage"),
  },
  {
    path: "/auth",
    Page: lazyPage(() => import("@/pages/public/Auth"), "AuthPage"),
  },
  {
    path: "/cart",
    Page: lazyPage(() => import("@/pages/public/Cart"), "CartPage"),
  },
  {
    path: "/warranty",
    Page: lazyPage(() => import("@/pages/public/Warranty"), "Warranty"),
  },
  {
    path: "/brands",
    Page: lazyPage(() => import("@/pages/public/Brands"), "BrandsPage"),
  },
  {
    path: "/profile",
    Page: lazyPage(() => import("@/pages/public/Profile"), "ProfilePage"),
  },
  {
    path: "/wishlist",
    Page: lazyPage(() => import("@/pages/public/Wishlist"), "WishlistPage"),
  },
  {
    path: "/products",
    Page: lazyPage(
      () => import("@/pages/public/Products/ProductsPage"),
      "ProductsPage",
    ),
  },
  {
    path: "/checkout",
    Page: lazyPage(() => import("@/pages/public/Checkout"), "CheckoutPage"),
  },
  {
    path: "/product/:id",
    Page: lazyPage(() => import("@/pages/public/Product"), "ProductDetails"),
  },
  {
    path: "/forgot-password",
    Page: lazyPage(
      () => import("@/pages/public/ForgotPassword"),
      "ForgotPassword",
    ),
  },
  {
    path: "/order-success",
    Page: lazyPage(
      () => import("@/pages/public/OrderSuccess"),
      "OrderSuccessPage",
    ),
  },
  {
    path: "/delivery-payment",
    Page: lazyPage(
      () => import("@/pages/public/DeliveryPayment"),
      "DeliveryPayment",
    ),
  },
  {
    path: "/reset-password/:token",
    Page: lazyPage(
      () => import("@/pages/public/ResetPassword"),
      "ResetPassword",
    ),
  },
  {
    path: "*",
    Page: lazyPage(() => import("@/pages/NotFound"), "NotFoundPage"),
  },
];

const allPages = [{ path: "/admin/*", Page: AdminRouter }, ...publicPages];

// Loads the file of the page at this address.
export const preloadPage = (address: string) =>
  allPages.find(({ path }) => matchPath(path, address))!.Page.preload();

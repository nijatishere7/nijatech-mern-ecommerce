import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { InternalAxiosRequestConfig } from "axios";
import type { ReactNode } from "react";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { AdminOrder, Product } from "@/types";

const product = {
  _id: "p1",
  title: "Test Laptop",
  price: 1000,
  description: "A laptop",
  rating: 4,
  images: ["/l.png"],
  brand: "Acer",
  category: "Laptops",
} as Product;

const json = (data: unknown) =>
  new Response(JSON.stringify(data), {
    headers: { "Content-Type": "application/json" },
  });

const signIn = (user: object) => {
  localStorage.setItem("userInfo", JSON.stringify(user));
};

const renderAt = async (path: string, element: ReactNode) => {
  const { store } = await import("@/redux/store");
  const { Toaster } = await import("react-hot-toast");
  render(
    <Provider store={store}>
      <Toaster />
      <MemoryRouter initialEntries={[path]}>{element}</MemoryRouter>
    </Provider>,
  );
  return store;
};

beforeEach(() => {
  window.scrollTo = () => {};
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("wishlist hearts", () => {
  it("product page saves the product and confirms it", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => json(product)));
    const { ProductDetails } = await import("@/pages/public/Product");
    const store = await renderAt(
      "/product/p1",
      <Routes>
        <Route path="/product/:id" element={<ProductDetails />} />
      </Routes>,
    );

    const cartButton = await screen.findByRole("button", { name: "Səbətə əlavə et" });
    fireEvent.click(cartButton.nextElementSibling!);

    expect(await screen.findByText("İstək siyahısına əlavə edildi")).toBeTruthy();
    expect(store.getState().wishlist.items).toEqual([product]);
  });

  // Without `relative` on the card, every heart lands at the top of the page.
  it.each(["ProductCard", "ProductCard2"] as const)("%s holds its own heart", async (name) => {
    const cards = await import("@/components/shared");
    const Card = cards[name];
    await renderAt("/", <Card product={product} />);

    const heart = document.querySelector(".lucide-heart")!.closest("button")!;
    expect(heart.parentElement!.classList.contains("relative")).toBe(true);
  });
});

describe("admin order window", () => {
  const order = {
    _id: "o1",
    user: { name: "Aysel", email: "a@example.com" },
    orderItems: [],
    totalPrice: 100,
    status: "processing",
    address: "Baku",
    phone: "+994500000000",
    createdAt: new Date().toISOString(),
  } as unknown as AdminOrder;

  it.each([
    ["confirms a new status", 200, {}, "Status yeniləndi!"],
    ["shows why a new status was refused", 400, { message: "Refused" }, "Refused"],
  ])("%s", async (_name, status, body, expected) => {
    signIn({ _id: "u2", role: "admin" });
    vi.stubGlobal(
      "fetch",
      vi.fn(
        async () =>
          new Response(JSON.stringify(body), {
            status,
            headers: { "Content-Type": "application/json" },
          }),
      ),
    );
    const { OrderDetailsModal } = await import("@/pages/admin/Orders/OrderDetailsModal");
    await renderAt("/", <OrderDetailsModal isOpen order={order} onClose={() => {}} />);

    fireEvent.change(screen.getByRole("combobox"), { target: { value: "shipped" } });

    expect(await screen.findByText(expected)).toBeTruthy();
  });
});

describe("product filters", () => {
  it("open once the brands have loaded", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => json({ Laptops: ["Acer"] })));
    const { ProductsPageFilters } = await import("@/pages/public/Products/components");
    await renderAt(
      "/",
      <ProductsPageFilters
        selectedBrands={[]}
        setSelectedBrands={() => {}}
        selectedCategory="Laptops"
        setSelectedCategory={() => {}}
      />,
    );

    expect(await screen.findByText("Filtrlər")).toBeTruthy();
    expect(await screen.findByText("Acer")).toBeTruthy();
  });
});

describe("profile page", () => {
  it("sends a guest to the login page", async () => {
    const { ProfilePage } = await import("@/pages/public/Profile");
    await renderAt(
      "/profile",
      <Routes>
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/auth" element={<p>login page</p>} />
      </Routes>,
    );

    expect(screen.getByText("login page")).toBeTruthy();
  });

  it("keeps an admin an admin after saving, also after a reload", async () => {
    const admin = { _id: "u2", name: "Admin", email: "admin@example.com" };
    signIn({ ...admin, role: "admin" });
    const { default: API } = await import("@/api/axios");
    API.defaults.adapter = async (config: InternalAxiosRequestConfig) => ({
      data: config.method === "put" ? { ...admin, name: "New Name" } : [],
      status: 200,
      statusText: "OK",
      headers: {},
      config,
    });
    const { ProfilePage } = await import("@/pages/public/Profile");
    await renderAt("/profile", <ProfilePage />);

    fireEvent.click(screen.getByText("Redaktə et"));
    fireEvent.click(await screen.findByText("Yadda saxla"));
    await waitFor(() => expect(screen.queryByText("Yadda saxla")).toBeNull());

    vi.resetModules(); // same effect as a page reload
    const { store } = await import("@/redux/store");
    expect(store.getState().auth.user).toMatchObject({
      name: "New Name",
      role: "admin",
    });
  });
});

describe("dead ends", () => {
  it("an unknown address shows a not found page with a way home", async () => {
    const { PublicRouter } = await import("@/routes/PublicRouter");
    await renderAt("/no-such-page", <PublicRouter />);

    expect(await screen.findByText("Səhifə tapılmadı")).toBeTruthy();
    expect(
      screen.getByRole("link", { name: "Ana səhifəyə qayıt" }).getAttribute("href"),
    ).toBe("/");
  });

  it("an unknown admin address does too", async () => {
    signIn({ _id: "u2", name: "Admin", role: "admin" });
    vi.stubGlobal("fetch", vi.fn(async () => json([])));
    const { AdminRouter } = await import("@/routes/AdminRouter");
    await renderAt(
      "/admin/no-such-page",
      <Routes>
        <Route path="/admin/*" element={<AdminRouter />} />
      </Routes>,
    );

    expect(await screen.findByText("Səhifə tapılmadı")).toBeTruthy();
  });

  it("the support link after an order opens an email", async () => {
    vi.doMock("canvas-confetti", () => ({ default: () => {} }));
    const { OrderSuccessPage } = await import("@/pages/public/OrderSuccess");
    await renderAt("/order-success", <OrderSuccessPage />);

    expect(
      screen.getByRole("link", { name: "Dəstək komandası" }).getAttribute("href"),
    ).toBe("mailto:info@nijatech.az");
  });

  it("a page that crashes shows a message instead of a blank screen", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.doMock("@/routes/AppRouter", () => ({
      AppRouter: () => {
        throw new Error("page crashed");
      },
    }));
    const { App } = await import("@/App");
    render(<App />);

    expect(screen.getByText("Xəta baş verdi")).toBeTruthy();
    expect(screen.queryByText(/page crashed/)).toBeNull();
    vi.doUnmock("@/routes/AppRouter");
  });
});

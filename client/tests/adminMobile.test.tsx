import { fireEvent, render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

const admin = { _id: "a1", name: "Nicat", email: "admin@example.com", role: "admin" };
const createdAt = "2026-03-05T10:00:00Z";
const order = {
  _id: "64b0000000000000000abcde",
  user: { _id: "u1", name: "Aysel" },
  orderItems: [{ product: "p1", name: "Mouse", image: "/m.png", price: 1250.5, qty: 1 }],
  totalPrice: 1250.5, status: "processing", createdAt,
};
const product = {
  _id: "p1", title: "Laptop", price: 1500, discountedPrice: 1250.5, description: "x", rating: 4,
  images: ["/l.png"], brand: "Acer", category: "Laptops", stock: 3,
};
const paging = { total: 1, page: 1, pages: 1 };
const answers: Record<string, unknown> = {
  "/admin/stats": {
    revenue: 1250.5, orders: 1, users: 1, products: 1, soldOut: 0, discounted: 0,
    thisMonth: { revenue: 1250.5, orders: 1, users: 1 }, sales: [],
  },
  "/admin/notifications": { notifications: [], total: 0, page: 1, pages: 1 },
  "/orders/search": { orders: [order], ...paging, counts: { processing: 1, shipped: 0, delivered: 0, cancelled: 0 } },
  "/users/search": {
    users: [{ _id: "u1", name: "Aysel", email: "aysel@example.com", role: "user", createdAt }, { ...admin, createdAt }],
    ...paging, counts: { user: 1, admin: 1 },
  },
  "/products/search": { products: [product], ...paging },
  "/products/category-counts": { Laptops: 1 },
  "/products/brands": { Laptops: ["Acer"] },
};

beforeEach(() => {
  localStorage.setItem("userInfo", JSON.stringify(admin));
  vi.stubGlobal(
    "fetch",
    vi.fn(async (request: Request) =>
      Response.json(answers[new URL(request.url).pathname.replace("/api", "")] ?? {}),
    ),
  );
});

const show = async (page: ReactNode) => {
  const { store } = await import("@/redux/store");
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={["/admin"]}>{page}</MemoryRouter>
    </Provider>,
  );
};
const pages = {
  users: async () => (await import("@/pages/admin/Users/Users")).UsersPage,
  orders: async () => (await import("@/pages/admin/Orders/Orders")).OrdersPage,
  products: async () => (await import("@/pages/admin/Products/Products")).ProductsPage,
  dashboard: async () => (await import("@/pages/admin/Dashboard/Dashboard")).Dashboard,
};
const open = async (name: keyof typeof pages) => {
  const Page = await pages[name]();
  await show(<Page />);
  return screen.findByRole("table");
};
const openLayout = async () => {
  const { AdminLayout } = await import("@/components/layouts/AdminLayout/AdminLayout");
  await show(
    <Routes>
      <Route path="/admin" element={<AdminLayout />} />
    </Routes>,
  );
};

// On phones the column names are hidden, so each cell has to carry its own.
it.each(["users", "orders", "products", "dashboard"] as const)(
  "each cell of the %s table names its column, except the first and the buttons",
  async (name) => {
    const table = await open(name);

    expect(table.classList).toContain("card-table");
    const columns = [...table.querySelectorAll("th")].map(({ textContent }) => textContent);
    const labels = [...table.querySelectorAll("tbody tr:first-child td")].map((cell) => cell.getAttribute("data-label"));
    expect(labels).toEqual([null, ...columns.slice(1, -1), null]);
  },
);

it("the header opens the menu, and no button floats over the page", async () => {
  await openLayout();
  const sidebar = document.querySelector("aside")!;
  expect(sidebar.className).toContain("-translate-x-full");

  fireEvent.click(within(screen.getByRole("banner")).getByRole("button", { name: "Menyunu aç" }));

  expect(sidebar.className).not.toContain("-translate-x-full");
  expect(document.querySelector(".fixed.bottom-6")).toBeNull();
});

describe("the same value looks the same everywhere", () => {
  it.each(["orders", "dashboard"] as const)("an order in the %s table", async (name) => {
    const row = within(await open(name));

    for (const text of ["#0ABCDE", "05.03.2026", "1.250,50 AZN"]) expect(row.getByText(text)).toBeTruthy();
    expect(document.body.textContent).not.toMatch(/₼|ORD-/);
  });

  it("an order in the customer's profile", async () => {
    const { default: API } = await import("@/api/axios");
    API.defaults.adapter = async (config) => ({ data: [order], status: 200, statusText: "OK", headers: {}, config });
    const { ProfilePage } = await import("@/pages/public/Profile/ProfilePage");
    const { store } = await import("@/redux/store");
    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={["/profile?tab=orders"]}>
          <ProfilePage />
        </MemoryRouter>
      </Provider>,
    );

    expect(await screen.findByText("#0ABCDE")).toBeTruthy();
    expect(screen.getByText("05.03.2026")).toBeTruthy();
  });

  it("prices and dates of products and users", async () => {
    await open("products");
    expect(screen.getByText("1.250,50 AZN")).toBeTruthy();
    expect(document.body.textContent).not.toContain("₼");
  });
});

describe("the panel is in Azerbaijani", () => {
  it("the menu and the header", async () => {
    await openLayout();
    const text = document.body.textContent;

    expect(screen.getByRole("link", { name: "İdarə paneli" })).toBeTruthy();
    expect(text).not.toMatch(/Dashboard|System|Business Manager/);
    expect(within(screen.getByRole("banner")).getByText("Admin")).toBeTruthy();
  });

  it("the roles", async () => {
    const table = within(await open("users"));

    expect(table.getByText("İstifadəçi", { selector: "span" })).toBeTruthy();
    expect(table.getByText("Admin", { selector: "span" })).toBeTruthy();
    expect(table.queryByText("user")).toBeNull();
    expect(table.getAllByText("05.03.2026")).toHaveLength(2);
  });

  it("the technical details of a product", async () => {
    await open("products");
    fireEvent.click(screen.getByRole("button", { name: "Redaktə et" }));

    for (const label of ["RAM", "Prosessor", "Ekran", "Yaddaş", "Video kart (VRAM)", "Çəki (kq)", "Qiymət (AZN)"])
      expect(screen.getByLabelText(label)).toBeTruthy();
  });
});

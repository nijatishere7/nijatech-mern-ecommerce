import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

const admin = { _id: "a1", name: "Nicat", email: "admin@example.com", role: "admin" };
const createdAt = "2026-03-05T10:00:00Z";
const order = {
  _id: "64b0000000000000000abcde",
  user: { _id: "u1", name: "Aysel" },
  orderItems: [{ product: "p1", name: "Mouse", image: "/m.png", price: 1250.5, qty: 1 }],
  totalPrice: 1250.5, status: "processing", createdAt,
};
const customer = { _id: "u1", name: "Aysel", email: "aysel@example.com", role: "user", createdAt };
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
    users: [customer, { ...admin, createdAt }],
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

const show = async (page: ReactNode, path = "/admin") => {
  const { store } = await import("@/redux/store");
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[path]}>{page}</MemoryRouter>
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

describe("on phones", () => {
  const byRole = (role: string, name: string | RegExp) => screen.getByRole(role, { name });
  const openForm = async () => {
    await open("products");
    fireEvent.click(byRole("button", "Yeni Məhsul"));
    return within(byRole("dialog", "Yeni Məhsul Əlavə Et"));
  };

  it("the search of the header has a hint that fits", async () => {
    vi.stubGlobal("innerWidth", 390);
    await openLayout();

    expect(screen.getByLabelText("Paneldə axtar").getAttribute("placeholder")).toBe("Axtar...");
  });

  it("the search of the header names what it finds on wider screens", async () => {
    await openLayout();

    expect(screen.getByLabelText("Paneldə axtar").getAttribute("placeholder")).toBe("Məhsul, istifadəçi və ya sifariş...");
  });

  it("the open menu covers the header too", async () => {
    await openLayout();
    fireEvent.click(byRole("button", "Menyunu aç"));

    const layer = (element: Element) => Number(/(?:^|\s)z-(\d+)/.exec(element.className)![1]);
    const backdrop = layer(document.querySelector(".fixed.inset-0")!);
    expect(backdrop).toBeGreaterThan(layer(byRole("banner", "")));
    expect(backdrop).toBeLessThan(layer(document.querySelector("aside")!));
  });

  it.each([
    ["users", "İstifadəçilər"],
    ["orders", "Sifarişlər"],
    ["products", "Məhsullar"],
    ["dashboard", "İdarə paneli"],
  ] as const)("the %s page shows its title", async (name, title) => {
    await open(name);

    expect(screen.getByRole("heading", { level: 1, name: title }).classList).not.toContain("sr-only");
  });

  it("the button for a new product has a text", async () => {
    await open("products");

    expect(within(byRole("button", "Yeni Məhsul")).getByText("Yeni")).toBeTruthy();
  });

  it("a long email can't make the user list wider", async () => {
    await open("users");

    expect(screen.getByText("aysel@example.com", { exact: false, selector: "p *, p" }).closest("div")!.classList).toContain("min-w-0");
  });

  it("the save button of the product form doesn't scroll away", async () => {
    const save = (await openForm()).getByRole("button", { name: "Məhsulu Yarat" });

    expect(save.closest("form")).toBeTruthy();
    expect(save.closest(".overflow-y-auto")).toBeNull();
  });

  it("the status of an order comes before its products", async () => {
    await open("orders");
    fireEvent.click(byRole("button", "Sifarişə bax"));

    expect(screen.getByLabelText("Sifariş Statusu").parentElement!.className).toContain("max-md:order-first");
  });
});

// While a field has the focus, as when Enter sends the form.
it.each(["Qiymət (AZN)", "Endirimli Qiymət"])("the field %s takes qəpik", async (label) => {
  await open("products");
  fireEvent.click(screen.getByRole("button", { name: "Yeni Məhsul" }));
  const input = screen.getByLabelText<HTMLInputElement>(label);

  input.focus();
  fireEvent.change(input, { target: { value: "1250.5" } });

  expect(input.validity.valid).toBe(true);
});

describe("the sales chart", () => {
  const sales = [
    { year: 2023, month: 2, total: 700, orders: 5 },
    { year: 2023, month: 4, total: 1250.5, orders: 7 },
  ];
  const stats = answers["/admin/stats"] as { sales: typeof sales };
  const openChart = async () => {
    stats.sales = sales;
    await open("dashboard");
    fireEvent.change(await screen.findByLabelText("İl"), { target: { value: "2023" } });
  };

  it("names the amount of the last month with sales", async () => {
    await openChart();

    expect(screen.getByText("Apr 2023: 1.250,50 AZN")).toBeTruthy();
  });

  it("names the amount of a month that is pressed", async () => {
    await openChart();
    fireEvent.click(screen.getByRole("button", { name: "Fev: 700 AZN" }));

    expect(screen.getByText("Fev 2023: 700 AZN")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Fev: 700 AZN" }).getAttribute("aria-pressed")).toBe("true");
  });

  it("forgets the month when the year changes", async () => {
    await openChart();
    fireEvent.click(screen.getByRole("button", { name: "Fev: 700 AZN" }));
    const year = new Date().getFullYear();
    fireEvent.change(screen.getByLabelText("İl"), { target: { value: String(year) } });

    expect(screen.queryByText(/^Fev \d+: /)).toBeNull();
  });
});

describe("the dot of the bell", () => {
  const notifications = answers["/admin/notifications"] as { notifications: object[] };
  const arrive = (day: string) =>
    (notifications.notifications = [{ _id: `n${day}`, type: "user", name: "Aysel", email: "aysel@example.com", createdAt: `2026-03-${day}T10:00:00Z` }]);
  const bell = () => screen.findByRole("button", { name: "Bildirişlər" });
  const dot = async () => (await bell()).querySelector(".bg-red-500");
  // A new visit: the page and its requests start afresh.
  const visit = async (path = "/admin") => {
    cleanup();
    vi.resetModules();
    const { AdminLayout } = await import("@/components/layouts/AdminLayout/AdminLayout");
    await show(
      <Routes>
        <Route path="/admin" element={<AdminLayout />}>
          <Route path="notifications" element={<p>Siyahı</p>} />
        </Route>
      </Routes>,
      path,
    );
    await waitFor(() => expect(fetch).toHaveBeenCalled());
    await act(async () => {});
  };

  beforeEach(() => localStorage.removeItem("notificationsSeen_a1"));
  afterAll(() => void (notifications.notifications = []));

  it("shows until the bell is opened, and comes back with a newer entry", async () => {
    arrive("05");
    await visit();
    await waitFor(async () => expect(await dot()).toBeTruthy());

    fireEvent.click(await bell());
    expect(await dot()).toBeNull();
    fireEvent.click(await bell());
    expect(await dot()).toBeNull();

    await visit();
    fireEvent.click(await bell());
    expect(await screen.findByText("Aysel (aysel@example.com)")).toBeTruthy();
    fireEvent.click(await bell());
    expect(await dot()).toBeNull();

    arrive("06");
    await visit();
    await waitFor(async () => expect(await dot()).toBeTruthy());
  });

  it("goes away on the page of the notifications", async () => {
    arrive("05");
    await visit("/admin/notifications");
    await waitFor(() => expect(localStorage.getItem("notificationsSeen_a1")).toBe("2026-03-05T10:00:00Z"));

    expect(await dot()).toBeNull();
  });

  it("has no count beside it that only counts the shown entries", async () => {
    arrive("05");
    await visit();
    fireEvent.click(await bell());

    expect(await screen.findByText("Aysel (aysel@example.com)")).toBeTruthy();
    expect(document.body.textContent).not.toContain("Aktiv");
  });
});

describe("the lists", () => {
  it.each(["orders", "dashboard"] as const)("cancel an order on the %s page without a bin", async (name) => {
    await open(name);
    const icon = screen.getByRole("button", { name: "Sifarişi ləğv et" }).querySelector("svg")!;

    expect(icon.classList).toContain("lucide-circle-x");
  });

  it("show the dash of a product without a rating in grey", async () => {
    product.rating = 0;
    const table = within(await open("products"));
    product.rating = 4;

    expect(table.getByText("—").className).toContain("text-slate-500");
    expect(table.getByText("—").closest('[class*="amber"]')).toBeNull();
  });

  it("show the person icon when the photo of a user is missing", async () => {
    Object.assign(customer, { avatar: "https://example.com/gone.jpg" });
    const row = (await open("users")).querySelector("tbody tr")!;
    delete (customer as { avatar?: string }).avatar;
    fireEvent.error(row.querySelector("img")!);

    expect(row.querySelector("img")).toBeNull();
    expect(row.querySelector(".lucide-user")).toBeTruthy();
  });
});

it("the panel has no Turkish words", async () => {
  await open("users");
  expect(document.body.textContent).not.toContain("Toplam");
  cleanup();

  await open("products");
  fireEvent.click(screen.getByRole("button", { name: "Redaktə et" }));
  expect(screen.getByText("Texniki Xüsusiyyətlər")).toBeTruthy();
  expect(document.body.textContent).not.toMatch(/Toplam|Özəllik/);
});

describe("only the heads of tables are in capitals", () => {
  const extra = {
    settings: async () => (await import("@/pages/admin/Settings/Settings")).SettingsPage,
    help: async () => (await import("@/pages/admin/HelpCenter/HelpCenter")).HelpCenterPage,
  };
  const capitals = () =>
    [...document.querySelectorAll('[class*="uppercase"]')]
      // The code of an order is written with capitals everywhere.
      .filter((element) => !element.closest("thead") && !/^ID: /.test(element.textContent!))
      .map(({ textContent }) => textContent);

  it.each(["users", "orders", "products", "dashboard"] as const)("on the %s page", async (name) => {
    await open(name);
    expect(capitals()).toEqual([]);
  });

  it.each(["settings", "help"] as const)("on the %s page", async (name) => {
    const Page = await extra[name]();
    await show(<Page />);
    expect(capitals()).toEqual([]);
  });

  it("in the menu", async () => {
    await openLayout();
    expect(capitals()).toEqual([]);
  });

  it.each([
    ["products", "Redaktə et"],
    ["orders", "Sifarişə bax"],
  ] as const)("in the window of the %s page", async (name, button) => {
    await open(name);
    fireEvent.click(screen.getByRole("button", { name: button }));
    expect(screen.getByRole("dialog")).toBeTruthy();
    expect(capitals()).toEqual([]);
  });
});

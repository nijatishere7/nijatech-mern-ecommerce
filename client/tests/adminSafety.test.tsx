import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { Provider } from "react-redux";
import { MemoryRouter, useLocation } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

const admin = { _id: "a1", name: "Admin", email: "admin@example.com", role: "admin" };
const createdAt = "2026-03-05T10:00:00Z";
const people = [
  { _id: "u1", name: "Aysel <b>x</b>", email: "aysel@example.com", role: "user", createdAt },
  { ...admin, createdAt },
  { _id: "a2", name: "Murad", email: "murad@example.com", role: "admin", createdAt },
];
const product = {
  _id: "p1", title: "Laptop", price: 1000, description: "x", rating: 4, images: ["/l.png"],
  brand: "Acer", category: "Laptops",
};
const order = {
  _id: "64b0000000000000000abcde",
  user: { _id: "u1", name: "Aysel" },
  orderItems: [{ product: "p1", name: "Mouse", image: "/gone.png", price: 100, qty: 1 }],
  totalPrice: 100, status: "processing", createdAt,
};
const paging = { total: 1, page: 1, pages: 1 };

let answers: Record<string, unknown>; // by path
let failing: string[]; // paths
let requests: { path: string; method: string; params: URLSearchParams; body: unknown }[];
let holdSaving: Promise<void> | undefined;

beforeEach(() => {
  localStorage.setItem("userInfo", JSON.stringify(admin));
  requests = [];
  failing = [];
  holdSaving = undefined;
  answers = {
    "/admin/stats": {
      revenue: 1, orders: 1, users: 1, products: 1, soldOut: 0, discounted: 0,
      thisMonth: { revenue: 1, orders: 1, users: 1 }, sales: [],
    },
    "/admin/notifications": { notifications: [], total: 0, page: 1, pages: 1 },
    "/orders/search": { orders: [order], ...paging, counts: { processing: 5, shipped: 4, delivered: 3, cancelled: 2 } },
    "/users/search": { users: people, ...paging, counts: { user: 1, admin: 2 } },
    "/products/search": { products: [product], ...paging },
    "/products/category-counts": { Laptops: 27 },
    "/products/brands": { Laptops: ["Acer"] },
  };
  vi.stubGlobal(
    "fetch",
    vi.fn(async (request: Request) => {
      const url = new URL(request.url);
      const path = url.pathname.replace("/api", "");
      const body = request.method === "GET" ? undefined : await request.json().catch(() => undefined);
      requests.push({ path, method: request.method, params: url.searchParams, body });
      if (request.method === "PUT") await holdSaving;
      if (failing.includes(path)) return Response.json({ message: "down" }, { status: 500 });
      return Response.json(answers[path] ?? {});
    }),
  );
});

const Address = () => {
  const { pathname, search } = useLocation();
  return <output>{pathname + search}</output>;
};
const show = async (page: ReactNode, address = "/admin") => {
  const { store } = await import("@/redux/store");
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[address]}>
        <Address />
        {page}
      </MemoryRouter>
    </Provider>,
  );
};
const openAdmin = async (address: string) => {
  const { AdminLayout } = await import("@/components/layouts/AdminLayout/AdminLayout");
  const { UsersPage } = await import("@/pages/admin/Users/Users");
  const { OrdersPage } = await import("@/pages/admin/Orders/Orders");
  const { ProductsPage } = await import("@/pages/admin/Products/Products");
  const { Route, Routes } = await import("react-router");
  await show(
    <Routes>
      <Route element={<AdminLayout />}>
        <Route path="/admin/users" element={<UsersPage />} />
        <Route path="/admin/orders" element={<OrdersPage />} />
        <Route path="/admin/products" element={<ProductsPage />} />
      </Route>
    </Routes>,
    address,
  );
};
const pages = {
  users: async () => show(await import("@/pages/admin/Users/Users").then(({ UsersPage: Page }) => <Page />)),
  orders: async () => show(await import("@/pages/admin/Orders/Orders").then(({ OrdersPage: Page }) => <Page />)),
  products: async () => show(await import("@/pages/admin/Products/Products").then(({ ProductsPage: Page }) => <Page />)),
  notifications: async () =>
    show(await import("@/pages/admin/Notifications/Notifications").then(({ NotificationsPage: Page }) => <Page />)),
  dashboard: async () => show(await import("@/pages/admin/Dashboard/Dashboard").then(({ Dashboard: Page }) => <Page />)),
};
const last = (path: string) => requests.filter((request) => request.path === path).at(-1)!.params;
const button = (name: string) => screen.getByRole<HTMLButtonElement>("button", { name });
const retry = () => fireEvent.click(button("Yenidən cəhd et"));
const swal = () => document.querySelector<HTMLElement>(".swal2-popup");
const answer = async (choice: "confirm" | "cancel") => {
  await waitFor(() => expect(swal()).toBeTruthy());
  fireEvent.click(document.querySelector(`.swal2-${choice}`)!);
  await waitFor(() => expect(swal()).toBeNull());
};

const figure = (title: string) =>
  within(screen.getByText(title, { selector: "p, p *" }).closest("div")!).getByRole("heading").textContent;

describe("when the server fails", () => {
  it.each([
    ["users", "/users/search", "aysel@example.com", "Toplam İstifadəçi"],
    ["orders", "/orders/search", "Aysel", "Hazırlanır"],
    ["products", "/products/search", "Laptop", null],
  ] as const)("the %s list says so instead of being empty, and can retry", async (page, path, row, card) => {
    failing = [path];
    await pages[page]();

    await screen.findByRole("alert");
    expect(document.querySelector("table")).toBeNull();
    expect(screen.queryByText(/tapılmadı/)).toBeNull();
    if (card) expect(figure(card)).toBe("—");

    failing = [];
    retry();

    expect(await screen.findByText(row)).toBeTruthy();
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("the product totals are unknown, not zero", async () => {
    failing = ["/products/category-counts", "/products/brands"];
    await pages.products();
    await screen.findByText("Laptop");

    for (const title of ["Toplam Məhsul", "Kateqoriyalar", "Brendlər"])
      expect(figure(title)).toBe("—");
  });

  it("a search typed before the answer stays in its field", async () => {
    failing = ["/users/search"];
    await pages.users();
    await screen.findByRole("alert");
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "ays" } });
    await waitFor(() => expect(last("/users/search").get("search")).toBe("ays"));

    await screen.findByRole("alert");
    expect(screen.getByRole<HTMLInputElement>("textbox").value).toBe("ays");
  });

  it("the notifications page says so", async () => {
    failing = ["/admin/notifications"];
    await pages.notifications();

    await screen.findByRole("alert");
    expect(document.body.textContent).not.toMatch(/Cəmi 0|heç bir bildiriş/);
    failing = [];
    retry();
    expect(await screen.findByText("Cəmi 0 bildiriş")).toBeTruthy();
  });

  it("the dashboard shows no empty chart or order list", async () => {
    failing = ["/admin/stats", "/orders/search"];
    await pages.dashboard();

    await waitFor(() => expect(screen.getAllByRole("alert")).toHaveLength(2));
    expect(screen.queryByText("Aylıq Satış Performansı")).toBeNull();
    expect(screen.queryByText("Hələ ki, sifariş yoxdur.")).toBeNull();
    failing = [];
    screen
      .getAllByRole("button", { name: "Yenidən cəhd et" })
      .forEach((retryButton) => fireEvent.click(retryButton));

    expect(await screen.findByText("Aylıq Satış Performansı")).toBeTruthy();
    expect(await screen.findByText("Aysel")).toBeTruthy();
  });

  it("the catalog card shows no empty chart", async () => {
    failing = ["/products/category-counts"];
    await pages.dashboard();

    await screen.findByRole("alert");
    expect(screen.queryByText("Noutbuklar")).toBeNull();
    failing = [];
    retry();

    expect(await screen.findByText("Noutbuklar")).toBeTruthy();
  });

  it("the header says so in the bell and in the search", async () => {
    failing = ["/admin/notifications", "/orders/search"];
    const { Header } = await import("@/components/layouts/AdminLayout/Header/Header");
    answers["/products/search"] = { products: [], ...paging };
    answers["/users/search"] = { users: [], ...paging };
    await show(<Header />);
    fireEvent.click(button("Bildirişlər"));

    expect(await screen.findByText("Bildirişləri yükləmək mümkün olmadı")).toBeTruthy();
    expect(screen.queryByText("Yeni bildiriş yoxdur")).toBeNull();

    fireEvent.change(screen.getByRole("textbox"), { target: { value: "abc" } });
    expect(await screen.findByText(/Axtarış tam alınmadı/)).toBeTruthy();
    expect(screen.queryByText("Uyğun nəticə tapılmadı")).toBeNull();
  });
});

describe("a search without results", () => {
  it.each([
    ["users", "/users/search", { users: [] }, "Heç bir istifadəçi tapılmadı.", "aysel@example.com"],
    ["orders", "/orders/search", { orders: [] }, "Heç bir sifariş tapılmadı.", "Aysel"],
    ["products", "/products/search", { products: [] }, "Heç bir məhsul tapılmadı.", "Laptop"],
  ] as const)("the %s list says so and clears the filters", async (page, path, nothing, text, row) => {
    const full = answers[path] as object;
    await pages[page]();
    await screen.findByText(row);
    answers[path] = { ...full, ...nothing };
    const field = screen.getByRole<HTMLInputElement>("textbox");
    const select = screen.getAllByRole<HTMLSelectElement>("combobox")[0];
    const option = select.options[1].value;
    fireEvent.change(select, { target: { value: option } });
    fireEvent.change(field, { target: { value: "zzz" } });

    await screen.findByText(text);
    await waitFor(() => expect(last(path).get("search")).toBe("zzz"));
    expect(document.querySelector("table")).toBeNull();
    answers[path] = full;
    fireEvent.click(button("Filtrləri təmizlə"));

    expect(await screen.findByText(row)).toBeTruthy();
    expect([field.value, select.value]).toEqual(["", ""]);
  });

  it("offers no reset when there is nothing to reset", async () => {
    answers["/orders/search"] = { ...(answers["/orders/search"] as object), orders: [] };
    await pages.orders();

    expect(await screen.findByText("Heç bir sifariş tapılmadı.")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Filtrləri təmizlə" })).toBeNull();
  });
});

describe("the search of the whole panel", () => {
  it.each([
    ["products", "Laptop", "Laptop"],
    ["users", "murad@example.com", "murad@example.com"],
    ["orders", "Sifariş #0ABCDE", order._id],
  ])("opens the %s list with the chosen result", async (list, result, search) => {
    await openAdmin("/admin/users");
    const header = within(screen.getByRole("banner"));
    fireEvent.change(header.getByRole("textbox"), { target: { value: "abc" } });
    fireEvent.click(await header.findByText(result));

    await waitFor(() => expect(document.querySelector("output")!.textContent).toBe(
      `/admin/${list}?${new URLSearchParams({ search })}`));
    await waitFor(() => expect(last(`/${list}/search`).get("search")).toBe(search));
    const main = within(screen.getByRole("main"));
    expect((await main.findByRole<HTMLInputElement>("textbox")).value).toBe(search);
    expect(header.getByRole<HTMLInputElement>("textbox").value).toBe("");
  });
});

describe("users", () => {
  const row = async (email: string) => within((await screen.findByText(email)).closest("tr")!);

  it("asks before it changes a role, and shows the name as plain text", async () => {
    await pages.users();
    const aysel = await row("aysel@example.com");

    fireEvent.click(aysel.getByRole("button", { name: "Admin et" }));
    await waitFor(() => expect(swal()).toBeTruthy());
    expect(document.querySelector(".swal2-title")!.textContent).toBe("Aysel <b>x</b> admin olsun?");
    await answer("cancel");
    expect(requests.some(({ method }) => method === "PUT")).toBe(false);

    fireEvent.click(aysel.getByRole("button", { name: "Admin et" }));
    await answer("confirm");
    await waitFor(() =>
      expect(requests.find(({ method }) => method === "PUT")).toMatchObject({ path: "/users/u1", body: { role: "admin" } }));
  });

  it("offers to delete only normal users, because the server refuses admins", async () => {
    await pages.users();

    expect((await row("aysel@example.com")).getByRole("button", { name: "Sil" })).toBeTruthy();
    expect((await row("admin@example.com")).queryByRole("button", { name: "Sil" })).toBeNull();
    expect((await row("murad@example.com")).queryByRole("button", { name: "Sil" })).toBeNull();
  });
});

describe("the product window", () => {
  const openWindow = async () => {
    await pages.products();
    await screen.findByText("Laptop");
    fireEvent.click(button("Redaktə et"));
    return screen.getByRole("dialog", { name: "Məhsulu Redaktə Et" });
  };
  const isOpen = () => screen.queryByRole("dialog", { name: "Məhsulu Redaktə Et" }) !== null;
  const title = () => screen.getByLabelText<HTMLInputElement>("Məhsulun Adı");

  it("closes at once when nothing changed", async () => {
    fireEvent.keyDown(await openWindow(), { key: "Escape" });

    expect(isOpen()).toBe(false);
    expect(swal()).toBeNull();
  });

  it("asks before it drops changes", async () => {
    const dialog = await openWindow();
    fireEvent.change(title(), { target: { value: "Yeni ad" } });

    fireEvent.keyDown(dialog, { key: "Escape" });
    await answer("cancel");
    expect(isOpen()).toBe(true);
    expect(title().value).toBe("Yeni ad");

    fireEvent.click(button("Ləğv et"));
    await answer("confirm");
    await waitFor(() => expect(isOpen()).toBe(false));
  });

  it("can't be saved twice or closed while it saves", async () => {
    let finish = () => {};
    holdSaving = new Promise((resolve) => (finish = resolve));
    const dialog = await openWindow();
    fireEvent.change(title(), { target: { value: "Yeni ad" } });
    fireEvent.click(button("Dəyişiklikləri Saxla"));

    await waitFor(() => expect(button("Yadda saxlanılır...").disabled).toBe(true));
    fireEvent.keyDown(dialog, { key: "Escape" });
    expect(isOpen()).toBe(true);
    expect(swal()).toBeNull();

    finish();
    await waitFor(() => expect(isOpen()).toBe(false));
    expect(requests.filter(({ method }) => method === "PUT")).toHaveLength(1);
  });
});

it("the order window shows an icon for a missing picture", async () => {
  await pages.orders();
  fireEvent.click(await screen.findByRole("button", { name: "Sifarişə bax" }));
  const dialog = within(screen.getByRole("dialog"));

  fireEvent.error(dialog.getByAltText("Mouse"));

  expect(dialog.getByRole("img", { name: "Mouse" }).tagName).toBe("SPAN");
});

it.each([["admin", 1], ["user", 0]])("the profile links to the panel for the role %s: %i", async (role, count) => {
  localStorage.setItem("userInfo", JSON.stringify({ ...admin, role }));
  const { default: API } = await import("@/api/axios");
  API.defaults.adapter = async (config) => ({ data: [], status: 200, statusText: "OK", headers: {}, config });
  const { ProfilePage } = await import("@/pages/public/Profile/ProfilePage");
  await show(<ProfilePage />, "/profile");

  const links = screen.queryAllByRole("link", { name: "Admin panel" });
  expect(links.map((link) => link.getAttribute("href"))).toEqual(Array(count).fill("/admin"));
});

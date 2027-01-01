import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { ComponentType } from "react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

const order = (id: string, status: string) => ({
  _id: id,
  user: { _id: "u1", name: `Customer ${id}`, email: "a@example.com" },
  orderItems: [{ product: "p1", name: "Laptop", image: "/l.png", price: 100, qty: 1 }],
  totalPrice: 100,
  status,
  address: "Baku",
  phone: "+994500000000",
  createdAt: new Date().toISOString(),
});
const person = (id: string, role: string) => ({
  _id: id,
  name: `Person ${id}`,
  email: `${id}@example.com`,
  role,
  createdAt: new Date().toISOString(),
});
const product = { _id: "p1", title: "Laptop", price: 100, rating: 4, images: [], brand: "Acer", category: "Laptops" };

let answers: Record<string, Record<string, unknown>>; // by path
let requests: { path: string; method: string; params: URLSearchParams }[];

beforeEach(() => {
  requests = [];
  answers = {
    "/orders/search": {
      orders: [order("aaaa1", "processing")],
      total: 45,
      page: 1,
      pages: 3,
      counts: { processing: 30, shipped: 7, delivered: 6, cancelled: 2 },
    },
    "/users/search": {
      users: [person("u1", "user")],
      total: 45,
      page: 1,
      pages: 3,
      counts: { user: 43, admin: 2 },
    },
    "/products/search": { products: [product], total: 27, page: 1, pages: 3 },
    "/products/category-counts": { Laptops: 20, SSD: 7 },
    "/products/brands": { Laptops: ["Acer", "Samsung"], SSD: ["Samsung"] },
  };
  vi.stubGlobal(
    "fetch",
    vi.fn(async (request) => {
      const url = new URL(request.url);
      const path = url.pathname.replace("/api", "");
      requests.push({ path, method: request.method, params: url.searchParams });
      return new Response(JSON.stringify(answers[path] ?? {}), {
        headers: { "Content-Type": "application/json" },
      });
    }),
  );
});

const open = async <Name extends string>(
  load: () => Promise<Record<Name, ComponentType>>,
  name: Name,
) => {
  const { store } = await import("@/redux/store");
  const Page: ComponentType = (await load())[name];
  render(
    <Provider store={store}>
      <MemoryRouter>
        <Page />
      </MemoryRouter>
    </Provider>,
  );
};
const pages: Record<
  string,
  [() => Promise<Record<string, ComponentType>>, string, string]
> = {
  orders: [() => import("@/pages/admin/Orders/Orders"), "OrdersPage", "Customer aaaa1"],
  users: [() => import("@/pages/admin/Users/Users"), "UsersPage", "Person u1"],
  products: [() => import("@/pages/admin/Products/Products"), "ProductsPage", "Laptop"],
};
const openPage = async (name: string) => {
  const [load, component, firstRow] = pages[name];
  await open(load, component);
  await screen.findByText(firstRow);
};
const last = (path: string) => requests.filter((request) => request.path === path).at(-1)!.params;
const card = (title: string) =>
  within(screen.getByText(title, { selector: "p, p *" }).closest("div")!).getByRole("heading").textContent;

describe.each(Object.keys(pages))("admin %s list", (name) => {
  const path = `/${name}/search`;

  it("asks for one page and never for the whole list", async () => {
    await openPage(name);

    fireEvent.click(screen.getByRole("button", { name: "Növbəti" }));

    await waitFor(() => expect(last(path).get("page")).toBe("2"));
    expect(requests.map((request) => request.path)).not.toContain(`/${name}`);
  });

  it("searches on the server from the first page, once typing stops", async () => {
    await openPage(name);
    fireEvent.click(screen.getByRole("button", { name: "Növbəti" }));
    await waitFor(() => expect(last(path).get("page")).toBe("2"));
    const before = requests.length;

    for (const value of ["l", "la", "lap"]) {
      fireEvent.change(screen.getByRole("textbox"), { target: { value } });
    }

    await waitFor(() => expect(last(path).get("search")).toBe("lap"));
    expect(last(path).get("page")).toBe("1");
    const searches = requests.slice(before).map(({ params }) => params.get("search"));
    expect(searches).not.toContain("l");
    expect(searches).not.toContain("la");
  });
});

describe("admin filters", () => {
  it("orders by status and age", async () => {
    await openPage("orders");
    expect(last("/orders/search").has("status")).toBe(false);

    const [status, days] = screen.getAllByRole("combobox");
    fireEvent.change(status, { target: { value: "shipped" } });
    fireEvent.change(days, { target: { value: "365" } });

    await waitFor(() => expect(last("/orders/search").get("days")).toBe("365"));
    expect(last("/orders/search").get("status")).toBe("shipped");
  });

  it("users by role", async () => {
    await openPage("users");

    fireEvent.change(screen.getByRole("combobox", { name: "Rol" }), { target: { value: "admin" } });

    await waitFor(() => expect(last("/users/search").get("role")).toBe("admin"));
  });

  describe("users in an order", () => {
    const sort = () => screen.getByRole<HTMLSelectElement>("combobox", { name: "Sırala" });

    it("offers four orders, the newest first by default", async () => {
      await openPage("users");

      expect([...sort().options].map((option) => option.text)).toEqual([
        "Ən yeni",
        "Ən köhnə",
        "Ad (A-Z)",
        "Ad (Z-A)",
      ]);
      expect(sort().selectedOptions[0].text).toBe("Ən yeni");
      expect(last("/users/search").has("sort")).toBe(false);
    });

    it("keeps the search and the role, and starts from the first page", async () => {
      await openPage("users");
      fireEvent.change(screen.getByRole("textbox"), { target: { value: "ays" } });
      await waitFor(() => expect(last("/users/search").get("search")).toBe("ays"));
      fireEvent.change(screen.getByRole("combobox", { name: "Rol" }), { target: { value: "user" } });
      fireEvent.click(screen.getByRole("button", { name: "Növbəti" }));
      await waitFor(() => expect(last("/users/search").get("page")).toBe("2"));

      fireEvent.change(sort(), { target: { value: "name-asc" } });

      await waitFor(() => expect(last("/users/search").get("sort")).toBe("name-asc"));
      expect(Object.fromEntries(last("/users/search"))).toEqual({
        search: "ays",
        role: "user",
        sort: "name-asc",
        page: "1",
      });
    });

    it("stays when the filters are cleared", async () => {
      await openPage("users");
      fireEvent.change(sort(), { target: { value: "oldest" } });
      await waitFor(() => expect(last("/users/search").get("sort")).toBe("oldest"));
      answers["/users/search"] = { ...answers["/users/search"], users: [] };
      fireEvent.change(screen.getByRole("combobox", { name: "Rol" }), { target: { value: "admin" } });
      await screen.findByText("Heç bir istifadəçi tapılmadı.");

      fireEvent.click(screen.getByRole("button", { name: "Filtrləri təmizlə" }));

      await screen.findByText("Person u1");
      expect(sort().value).toBe("oldest");
    });
  });

  it("products by category", async () => {
    await openPage("products");

    fireEvent.change(screen.getByRole("combobox"), { target: { value: "SSD" } });

    await waitFor(() => expect(last("/products/search").get("category")).toBe("SSD"));
  });
});

describe("admin totals count everything, not one page", () => {
  it("orders", async () => {
    await openPage("orders");

    expect(card("Yoldadır")).toBe("7");
    expect(card("Çatdırıldı")).toBe("6");
  });

  it("users", async () => {
    await openPage("users");

    expect(card("Toplam İstifadəçi")).toBe("45");
    expect(card("Adminlər")).toBe("2");
  });

  it("products", async () => {
    await openPage("products");

    await waitFor(() => expect(card("Toplam Məhsul")).toBe("27"));
    expect(card("Kateqoriyalar")).toBe("2");
    expect(card("Brendlər")).toBe("2");
  });
});

describe("admin product ratings", () => {
  const rating = async (value: number) => {
    answers["/products/search"] = { ...answers["/products/search"], products: [{ ...product, rating: value }] };
    await openPage("products");
    return document.querySelector("[data-label=Reytinq]")!;
  };

  it("shows a dash and no star when there is no rating", async () => {
    const cell = await rating(0);

    expect(cell.textContent).toBe("—");
    expect(cell.querySelector("svg")).toBeNull();
  });

  it("shows a star with the number", async () => {
    const cell = await rating(4);

    expect(cell.textContent!.trim()).toBe("4");
    expect(cell.querySelector("svg")).toBeTruthy();
  });
});

describe("admin order window", () => {
  it("stays open with the new status when the order leaves the filtered list", async () => {
    await openPage("orders");
    fireEvent.click(document.querySelector("tbody button")!);
    const select = screen.getAllByRole("combobox").at(-1)!;
    answers["/orders/search"] = { ...answers["/orders/search"], orders: [] };
    answers["/orders/aaaa1"] = { ...order("aaaa1", "shipped"), user: "u1" };

    fireEvent.change(select, { target: { value: "shipped" } });

    await waitFor(() => expect(screen.queryByText("Heç bir sifariş tapılmadı.")).toBeTruthy());
    expect(screen.getByText("Sifariş Detalları")).toBeTruthy();
    expect(screen.getAllByRole<HTMLSelectElement>("combobox").at(-1)!.value).toBe("shipped");
    expect(screen.getByText("Customer aaaa1")).toBeTruthy();
  });
});

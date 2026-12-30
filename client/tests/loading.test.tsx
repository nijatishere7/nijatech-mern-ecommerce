import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { lazy } from "react";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const product = (id: string, title: string) => ({
  _id: id,
  title,
  price: 100,
  discountedPrice: 90,
  description: title,
  rating: 4,
  images: ["/l.png"],
  brand: "Acer",
  category: "Laptops",
  stock: 1,
});
const products = ["p1", "p2", "p3", "p4", "p5"].map((id) => product(id, `Laptop ${id}`));
const answers: Record<string, object> = {
  "/products": products,
  "/products/search": { products, total: 5, page: 1, pages: 1 },
  "/products/category-counts": { Laptops: 5 },
  "/products/brands": { Laptops: ["Acer"] },
};

let answerAll: () => void;

// The first load of a page can take longer than a test may.
beforeAll(async () => {
  const { publicPages } = await import("@/routes/pages");
  await Promise.all(publicPages.map(({ Page }) => Page.preload()));
}, 60_000);

// The server answers only when a test says so.
beforeEach(() => {
  const ready = new Promise<void>((resolve) => (answerAll = resolve));
  vi.stubGlobal(
    "fetch",
    vi.fn(async (request: Request) => {
      await ready;
      const path = new URL(request.url).pathname.replace("/api", "");
      return Response.json(answers[path] ?? {});
    }),
  );
});

const open = async (path: string) => {
  const { store } = await import("@/redux/store");
  const { PublicRouter } = await import("@/routes/PublicRouter");
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[path]}>
        <PublicRouter />
      </MemoryRouter>
    </Provider>,
  );
  await waitFor(() => expect(screen.queryAllByText(/yüklənir/i)).not.toEqual([]));
};
const main = () => within(screen.getByRole("main"));
const load = async () => {
  await act(async () => answerAll());
  await waitFor(() => expect(screen.queryAllByText(/yüklənir/i)).toEqual([]));
};

describe("while the products load", () => {
  it("the catalog already shows its title, filters and sorting", async () => {
    await open("/products?category=Laptops");

    expect(await main().findByRole("heading", { level: 1, name: "Noutbuklar" })).toBeTruthy();
    expect(main().getByRole("combobox", { name: "Sırala" })).toBeTruthy();
    expect(main().getAllByRole("button", { name: "Monitorlar" })).not.toEqual([]);
    expect(main().queryByText("Heç bir məhsul tapılmadı")).toBeNull();

    await load();
    expect(main().getByText("5 məhsul tapıldı")).toBeTruthy();
    expect(main().getByRole("link", { name: "Laptop p1" })).toBeTruthy();
  });

  it("the cart already shows its items, but the order waits for the stock", async () => {
    const item = { _id: "p1", title: "Laptop p1", price: 90, image: "/l.png", quantity: 2 };
    localStorage.setItem("cart_guest", JSON.stringify([item]));
    await open("/cart");
    const checkout = () => main().getByRole<HTMLButtonElement>("button", { name: "Sifarişi Tamamla" });

    expect(await main().findByRole("link", { name: "Laptop p1" })).toBeTruthy();
    expect(checkout().disabled).toBe(true);

    await load();
    expect(main().getByText("Anbarda 1 ədəd qalıb")).toBeTruthy();
    fireEvent.click(main().getByRole("button", { name: "Laptop p1: sayı azalt" }));
    expect(checkout().disabled).toBe(false);
  });

  it("the home page already shows the categories, without false numbers", async () => {
    await open("/");

    expect(await main().findByText("Kateqoriyalar")).toBeTruthy();
    expect(main().getAllByText("Noutbuklar")).not.toEqual([]);
    expect(main().queryAllByText(/^\d+ məhsul$/)).toEqual([]);

    await load();
    expect(main().getAllByText("5 məhsul")).not.toEqual([]);
    expect(main().getAllByRole("link", { name: "Laptop p1" })).not.toEqual([]);
  });

  it("the footer stays below the screen until the code of a page arrives", async () => {
    const { MainLayout } = await import("@/components/layouts/MainLayout/MainLayout");
    const { store } = await import("@/redux/store");
    const Never = lazy(() => new Promise<never>(() => {}));
    render(
      <Provider store={store}>
        <MemoryRouter>
          <Routes>
            <Route element={<MainLayout />}>
              <Route path="/" element={<Never />} />
            </Route>
          </Routes>
        </MemoryRouter>
      </Provider>,
    );

    expect(main().getByRole("status").parentElement?.className).toContain("min-h-screen");
  });

  it.each(["/faq", "/delivery-payment", "/warranty"])(
    "%s ends where its text ends, but the footer never floats",
    async (path) => {
      await open(path);
      await main().findByRole("heading", { level: 1 });

      const page = screen.getByRole("main");
      expect(page.className).toContain("flex-1");
      expect(page.outerHTML).not.toContain("min-h-screen");
      expect(page.parentElement?.className).toContain("min-h-screen");
    },
  );
});

// Otherwise it shows as a gray stripe at the edge of every page.
it("the menu has a shadow only when it is open", async () => {
  await open("/products");
  const menu = () => document.querySelector('[aria-label="Menyu"]')!.className;
  expect(menu()).not.toContain("shadow");

  fireEvent.click(screen.getByRole("button", { name: /menyunu aç/i }));

  expect(menu()).toContain("shadow");
});

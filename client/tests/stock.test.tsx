import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { ComponentType } from "react";
import toast, { Toaster } from "react-hot-toast";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { Product } from "@/types";

const product = (overrides?: Partial<Product>) => ({
  _id: "p1",
  title: "Laptop",
  price: 100,
  discountedPrice: null,
  description: "A laptop",
  rating: 4,
  images: ["/l.png"],
  brand: "Acer",
  category: "Laptops",
  stock: null,
  ...overrides,
});
const cartItem = (quantity: number) => ({ _id: "p1", title: "Laptop", price: 100, image: "/l.png", quantity });

let catalog: object[];
let sent: Record<string, unknown>[];

beforeEach(() => {
  sent = [];
  toast.remove(); // messages outlive a test
  vi.stubGlobal(
    "fetch",
    vi.fn(async (request: Request) => {
      if (request.method !== "GET") sent.push(await request.json());
      let data: object = catalog;
      if (/\/products\/p1$/.test(request.url)) data = catalog[0];
      if (request.url.includes("/products/search")) data = { products: catalog };
      if (/\/products\/(brands|category-counts)$/.test(request.url)) data = {};
      return new Response(JSON.stringify(data), {
        headers: { "Content-Type": "application/json" },
      });
    }),
  );
});

const open = async <Name extends string>(
  load: () => Promise<Record<Name, ComponentType>>,
  name: Name,
  { path = "/", route = "/" } = {},
) => {
  const { store } = await import("@/redux/store");
  const Page: ComponentType = (await load())[name];
  render(
    <Provider store={store}>
      <Toaster />
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path={route} element={<Page />} />
          <Route path="*" element={<p>other page</p>} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  );
  return store;
};
type Store = typeof import("@/redux/store").store;
const quantity = (store: Store) => store.getState().cart.items[0]?.quantity;

describe("product cards", () => {
  const cards = [["ProductCard"], ["ProductCard2"]] as const;
  const openCard = async (name: "ProductCard" | "ProductCard2", item: object) => {
    const { [name]: Card } = await import("@/components/shared");
    return open(async () => ({ Page: () => <Card product={item as Product} /> }), "Page");
  };

  it.each(cards)("%s can't be added when sold out", async (name) => {
    await openCard(name, product({ stock: 0 }));

    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Stokda yoxdur" }).disabled).toBe(true);
    expect(screen.queryByText("Səbətə at")).toBeNull();
  });

  it.each(cards)("%s stops at the stock and says so", async (name) => {
    localStorage.setItem("cart_guest", JSON.stringify([cartItem(2)]));
    const store = await openCard(name, product({ stock: 2 }));

    fireEvent.click(screen.getByText("Səbətə at"));

    expect(await screen.findByText(/ən çoxu 2 ədəd/)).toBeTruthy();
    expect(quantity(store)).toBe(2);
    expect(screen.queryByText(/səbətə əlavə edildi/)).toBeNull();
  });

  it.each(cards)("%s allows 10 without a stock number", async (name) => {
    localStorage.setItem("cart_guest", JSON.stringify([cartItem(9)]));
    const store = await openCard(name, product());

    fireEvent.click(screen.getByText("Səbətə at"));

    expect(await screen.findByText(/səbətə əlavə edildi/)).toBeTruthy();
    expect(quantity(store)).toBe(10);
  });
});

describe("product page", () => {
  const openProduct = async (item: object) => {
    catalog = [item];
    const store = await open(() => import("@/pages/public/Product"), "ProductDetails", {
      path: "/product/p1",
      route: "/product/:id",
    });
    await screen.findByRole("heading", { name: "Laptop" });
    return store;
  };
  const plus = () => document.querySelector(".lucide-plus")!.closest("button")!;

  it("limits the quantity to the stock and shows what is left", async () => {
    const store = await openProduct(product({ stock: 2 }));

    expect(screen.getByText("Anbarda 2 ədəd qalıb")).toBeTruthy();
    for (let i = 0; i < 5; i++) fireEvent.click(plus());
    fireEvent.click(screen.getAllByRole("button", { name: "Səbətə əlavə et" })[0]);

    expect(quantity(store)).toBe(2);
  });

  it("can't be added when sold out", async () => {
    await openProduct(product({ stock: 0 }));

    const buttons = screen.getAllByRole<HTMLButtonElement>("button", { name: "Stokda yoxdur" });
    expect(buttons.every((button) => button.disabled)).toBe(true);
    expect(screen.queryByText("Səbətə əlavə et")).toBeNull();
  });

  it("says nothing about stock when there is no number", async () => {
    await openProduct(product());

    expect(document.body.textContent).not.toMatch(/Anbarda|Stokda/);
  });
});

describe("wishlist", () => {
  it("uses today's stock and price, not those saved with the heart", async () => {
    localStorage.setItem("wishlist", JSON.stringify([product({ stock: 0 })]));
    catalog = [product({ stock: 5, price: 80 })];
    const store = await open(() => import("@/pages/public/Wishlist"), "WishlistPage");

    fireEvent.click(await screen.findByText("Səbətə at"));

    expect(store.getState().cart.items[0]).toMatchObject({ price: 80, quantity: 1 });
  });

  it("keeps a sold out product in the list", async () => {
    localStorage.setItem("wishlist", JSON.stringify([product()]));
    catalog = [product({ stock: 0 })];
    await open(() => import("@/pages/public/Wishlist"), "WishlistPage");

    expect((await screen.findByRole<HTMLButtonElement>("button", { name: "Stokda yoxdur" })).disabled).toBe(true);
  });
});

describe("cart page", () => {
  const openCart = async (count: number, item: object) => {
    localStorage.setItem("cart_guest", JSON.stringify([cartItem(count)]));
    catalog = [item];
    const store = await open(() => import("@/pages/public/Cart"), "CartPage");
    await screen.findByText("Sifarişi Tamamla");
    await waitFor(() => expect(screen.queryAllByText(/yüklənir/i)).toEqual([]));
    return store;
  };
  const plus = () => document.querySelector(".lucide-plus")!.closest("button")!;
  const checkout = () => screen.getByText<HTMLButtonElement>("Sifarişi Tamamla");

  it("stops raising at the stock", async () => {
    const store = await openCart(1, product({ stock: 2 }));

    fireEvent.click(plus());
    expect(plus().disabled).toBe(true);
    fireEvent.click(plus());

    expect(quantity(store)).toBe(2);
    expect(checkout().disabled).toBe(false);
  });

  it("stops raising at 10 without a stock number", async () => {
    await openCart(10, product());

    expect(plus().disabled).toBe(true);
    expect(checkout().disabled).toBe(false);
  });

  it.each([
    [{ stock: 1 }, "Anbarda 1 ədəd qalıb"],
    [{ stock: 0 }, "Stokda yoxdur"],
  ])("blocks the checkout when the cart holds more than %j", async (stock, message) => {
    await openCart(2, product(stock));

    expect(screen.getByText(message)).toBeTruthy();
    expect(checkout().disabled).toBe(true);
  });

  it("allows the checkout again once the quantity fits", async () => {
    await openCart(2, product({ stock: 1 }));

    fireEvent.click(document.querySelector(".lucide-minus")!.closest("button")!);

    expect(checkout().disabled).toBe(false);
  });
});

describe("cart limits outside the pages", () => {
  it("a merged guest cart stays within 10", async () => {
    localStorage.setItem("cart_u1", JSON.stringify([cartItem(7)]));
    localStorage.setItem("cart_guest", JSON.stringify([cartItem(6)]));
    localStorage.setItem("userInfo", JSON.stringify({ _id: "u1" }));
    const { store } = await import("@/redux/store");
    const { loadUserCart } = await import("@/redux/slices/cartSlice");

    store.dispatch(loadUserCart());

    expect(quantity(store)).toBe(10);
  });
});

describe("admin products", () => {
  const openAdmin = async (items: object[]) => {
    catalog = items;
    await open(() => import("@/pages/admin/Products/Products"), "ProductsPage");
    await screen.findByText("Laptop");
  };
  const save = () => fireEvent.submit(document.querySelector("form")!);

  it("lists the stock of every product", async () => {
    await openAdmin([
      product({ stock: 7 }),
      product({ _id: "p2", title: "Mouse", stock: 0 }),
      product({ _id: "p3", title: "Screen" }),
    ]);

    const row = (title: string) => within(screen.getByText(title).closest("tr")!);
    expect(row("Laptop").getByText("7")).toBeTruthy();
    expect(row("Mouse").getByText("Stokda yoxdur")).toBeTruthy();
    expect(row("Screen").getByText("Limitsiz")).toBeTruthy();
  });

  it("sends a changed stock number", async () => {
    await openAdmin([product({ stock: 7 })]);
    fireEvent.click(document.querySelector("tbody button")!);

    fireEvent.change(screen.getByLabelText("Stok (ədəd)"), { target: { value: "12" } });
    save();

    await waitFor(() => expect(sent).toHaveLength(1));
    expect(sent[0].stock).toBe("12");
  });

  // Sales made while the window is open must not be undone.
  it("leaves the stock out when it was not changed", async () => {
    await openAdmin([product({ stock: 7 })]);
    fireEvent.click(document.querySelector("tbody button")!);

    fireEvent.change(document.querySelector("[name=title]")!, { target: { value: "New" } });
    save();

    await waitFor(() => expect(sent).toHaveLength(1));
    expect(sent[0].title).toBe("New");
    expect(sent[0]).not.toHaveProperty("stock");
  });
});

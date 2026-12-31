import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { ComponentType } from "react";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { Product } from "@/types";

const laptop = {
  _id: "p1",
  title: "Laptop",
  price: 100,
  discountedPrice: null,
  description: "A laptop",
  rating: 4,
  images: ["/l.png", "/side.png"],
  brand: "Acer",
  category: "Laptops",
  stock: null,
} as Partial<Product> as Product;
const saved = { _id: "p1", title: "Laptop", price: 100, image: "/l.png", quantity: 1 };

let answer: () => Response;
const json = (data: object, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });

beforeEach(() => {
  answer = () => json(laptop);
  vi.stubGlobal(
    "fetch",
    vi.fn(async (request: Request) =>
      /\/products\/p1$/.test(request.url) ? answer() : json([]),
    ),
  );
});

const open = async (Page: ComponentType, path = "/", route = "/") => {
  const { store } = await import("@/redux/store");
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path={route} element={<Page />} />
          <Route path="*" element={<p>other page</p>} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  );
};

const openCard = async () => {
  const { ProductCard } = await import("@/components/shared");
  await open(() => <ProductCard product={laptop} />);
};
const openWishlist = async () => {
  localStorage.setItem("wishlist", JSON.stringify([laptop]));
  const { WishlistPage } = await import("@/pages/public/Wishlist");
  await open(WishlistPage);
};
const openCart = async () => {
  localStorage.setItem("cart_guest", JSON.stringify([saved]));
  const { CartPage } = await import("@/pages/public/Cart");
  await open(CartPage);
  await screen.findByRole("heading", { name: "Laptop" });
};
const openProduct = async () => {
  const { ProductDetails } = await import("@/pages/public/Product");
  await open(ProductDetails, "/product/p1", "/product/:id");
};

const places: [string, () => Promise<void>][] = [
  ["the card", openCard],
  ["the wishlist", openWishlist],
  ["the cart", openCart],
];

describe("a product's title", () => {
  it.each(places)("opens the product from %s", async (_, show) => {
    await show();

    const title = screen.getByRole("heading", { name: "Laptop" });
    const link = within(title).getByRole("link", { name: "Laptop" });
    expect(link.getAttribute("href")).toBe("/product/p1");
  });
});

describe("a missing picture", () => {
  it.each(places)("shows an icon in %s", async (_, show) => {
    await show();

    fireEvent.error(document.querySelector('img[src="/l.png"]')!);

    expect(document.querySelector('img[src="/l.png"]')).toBeNull();
    expect(document.querySelector(".lucide-image")).toBeTruthy();
  });

  it("doesn't hide the other pictures of the product", async () => {
    await openProduct();
    fireEvent.error(await screen.findByAltText("Laptop"));
    expect(screen.queryByAltText("Laptop")).toBeNull();
    expect(screen.getByRole("img", { name: "Laptop" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Şəkil 2" }));

    expect(screen.getByAltText("Laptop").getAttribute("src")).toBe("/side.png");
  });
});

describe("the quantity on the product page", () => {
  const button = (name: string) => screen.getByRole<HTMLButtonElement>("button", { name });

  it("can't go under 1 or over the stock", async () => {
    answer = () => json({ ...laptop, stock: 2 });
    await openProduct();
    await screen.findByRole("heading", { name: "Laptop" });

    expect(button("Sayı azalt").disabled).toBe(true);
    expect(button("Sayı artır").disabled).toBe(false);
    fireEvent.click(button("Sayı artır"));
    expect(button("Sayı azalt").disabled).toBe(false);
    expect(button("Sayı artır").disabled).toBe(true);
  });

  it("isn't asked for when the product is sold out", async () => {
    answer = () => json({ ...laptop, stock: 0 });
    await openProduct();
    await screen.findByRole("heading", { name: "Laptop" });

    expect(screen.queryByRole("button", { name: "Sayı artır" })).toBeNull();
  });
});

describe("the product page", () => {
  const openWith = async (changes: object) => {
    answer = () => json({ ...laptop, ...changes });
    await openProduct();
    await screen.findByRole("heading", { name: "Laptop" });
  };

  it("lists the specs in one table, without the missing ones", async () => {
    await openWith({ ram: "16GB", processor: null, weight: 2.4 });

    const rows = within(screen.getByRole("table", { name: "Texniki xüsusiyyətlər" }))
      .getAllByRole("row")
      .map((row) => [...row.children].map((cell) => cell.textContent));
    expect(rows).toEqual([
      ["Brend", "Acer"],
      ["RAM", "16GB"],
      ["Çəki", "2.4 kq"],
      ["Kateqoriya", "Noutbuklar"],
    ]);
  });

  it("names the brand only in the table", async () => {
    await openWith({});

    expect(screen.getAllByText("Acer")).toHaveLength(1);
    expect(screen.getByText("Acer").closest("table")).toBeTruthy();
  });

  it("adds the product's own list of specs to the table", async () => {
    await openWith({ specs: [{ label: "Sensor", value: "HERO 25K" }] });

    const row = screen.getByRole("row", { name: "Sensor HERO 25K" });
    expect(row.nextElementSibling!.textContent).toBe("KateqoriyaNoutbuklar");
  });

  it("shows small pictures only when there are several", async () => {
    await openWith({ images: ["/l.png"] });

    expect(screen.queryByRole("button", { name: /Şəkil/ })).toBeNull();
    expect(screen.getByAltText("Laptop")).toBeTruthy();
  });

  it("shows no rating, because the shop has no reviews", async () => {
    await openWith({ rating: 4.2 });

    expect(screen.queryByText(/4\.2/)).toBeNull();
  });

  it.each([
    [1140, "-5%"],
    [1125, "-6%"],
    [960, "-20%"],
    [null, null],
  ])("a product of 1200 AZN for %s has the badge %s", async (discountedPrice, badge) => {
    await openWith({ price: 1200, discountedPrice });

    expect(screen.queryByText(/^-.*%$/)?.textContent ?? null).toBe(badge);
    expect(document.querySelectorAll(".line-through")).toHaveLength(badge ? 1 : 0);
  });

  it.each([
    [500, "Çatdırılma 10 AZN, 500 AZN-dən yuxarı pulsuz"],
    [501, "Pulsuz çatdırılma"],
  ])("for %s AZN says: %s", async (price, delivery) => {
    await openWith({ price, discountedPrice: null });

    expect(screen.getByText(delivery)).toBeTruthy();
    expect(screen.getByText("Bakıda 24 saat, regionlara 2–3 iş günü")).toBeTruthy();
    expect(screen.getByText("12–24 ay rəsmi zəmanət")).toBeTruthy();
    expect(screen.getByText("14 gün ərzində qaytarma")).toBeTruthy();
  });
});

describe("a product page that can't be shown", () => {
  it.each([404, 400])("offers the catalog when there is no such product (%i)", async (status) => {
    answer = () => json({ message: "Məhsul tapılmadı" }, status);
    await openProduct();

    expect(await screen.findByRole("heading", { name: "Məhsul tapılmadı" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Məhsullara bax" }).getAttribute("href")).toBe("/products");
    expect(document.title).toBe("Məhsul tapılmadı | Nijatech");
  });

  it("offers another try after any other error", async () => {
    answer = () => json({}, 500);
    await openProduct();
    const retry = await screen.findByRole("button", { name: "Yenidən cəhd et" });
    expect(screen.queryByText("Məhsul tapılmadı")).toBeNull();

    answer = () => json(laptop);
    fireEvent.click(retry);

    await waitFor(() => expect(screen.getByRole("heading", { name: "Laptop" })).toBeTruthy());
  });
});

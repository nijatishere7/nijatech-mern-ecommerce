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

const openCard = async (name: "ProductCard" | "ProductCard2") => {
  const { [name]: Card } = await import("@/components/shared");
  await open(() => <Card product={laptop} />);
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
  ["the home card", () => openCard("ProductCard")],
  ["the catalog card", () => openCard("ProductCard2")],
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

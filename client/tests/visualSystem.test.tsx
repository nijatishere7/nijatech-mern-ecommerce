import { readdirSync, readFileSync } from "node:fs";
import { fireEvent, render, screen } from "@testing-library/react";
import type { ComponentType } from "react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { Product } from "@/types";

const laptop = {
  _id: "p1",
  title: "Laptop",
  price: 1200,
  discountedPrice: 1000,
  discountPercentage: 17,
  description: "A laptop",
  rating: 4.2,
  images: ["/l.png"],
  brand: "Acer",
  category: "Laptops",
  stock: 5,
} as Partial<Product> as Product;

const open = async (Page: ComponentType) => {
  const { store } = await import("@/redux/store");
  render(
    <Provider store={store}>
      <MemoryRouter>
        <Page />
      </MemoryRouter>
    </Provider>,
  );
  return store;
};

beforeEach(() => {
  vi.stubGlobal(
    "fetch",
    vi.fn(
      async () =>
        new Response("[]", { headers: { "Content-Type": "application/json" } }),
    ),
  );
});

describe("the one product card", () => {
  const showsEverything = () => {
    expect(screen.getByText("Acer")).toBeTruthy();
    expect(screen.getByRole("img", { name: "Reytinq: 4.2 / 5" })).toBeTruthy();
    expect(screen.getByText("-17%")).toBeTruthy();
    expect(screen.getByText("1.000 AZN")).toBeTruthy();
    expect(screen.getByText("1.200 AZN").className).toContain("line-through");
    expect(screen.getByRole("link", { name: "Ətraflı" })).toBeTruthy();
  };

  it("shows the brand, rating and old price", async () => {
    const { ProductCard } = await import("@/components/shared");
    await open(() => <ProductCard product={laptop} />);

    showsEverything();
  });

  const openWishlist = async () => {
    localStorage.setItem("wishlist", JSON.stringify([laptop]));
    const { WishlistPage } = await import("@/pages/public/Wishlist");
    return open(WishlistPage);
  };

  it("is also the card of the wishlist", async () => {
    await openWishlist();

    showsEverything();
  });

  it("leaves the wishlist with its heart", async () => {
    const store = await openWishlist();

    const heart = screen.getByRole("button", { name: /Laptop: istək siyahısı/ });
    expect(heart.getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(heart);

    expect(store.getState().wishlist.items).toEqual([]);
    expect(screen.getByText("İstək siyahınız boşdur")).toBeTruthy();
  });

  it("moves from the wishlist to the cart", async () => {
    const store = await openWishlist();

    fireEvent.click(screen.getByRole("button", { name: "Səbətə at" }));

    expect(store.getState().wishlist.items).toEqual([]);
    expect(store.getState().cart.items.map((item) => item._id)).toEqual(["p1"]);
  });
});

describe("the styles", () => {
  const files = readdirSync("src", { recursive: true, encoding: "utf8" })
    .filter((file) => file.endsWith(".tsx"))
    .map((file) => ({ file, text: readFileSync(`src/${file}`, "utf8") }));
  const using = (pattern: RegExp) =>
    files.flatMap(({ file, text }) =>
      (text.match(pattern) ?? []).map((found) => `${file}: ${found}`),
    );
  const css = readFileSync("src/App.css", "utf8");

  it("use Inter on one light background", () => {
    expect(css).toMatch(/--font-sans: "Inter Variable"/);
    expect(css).toMatch(/--color-page: #f4f7fb/);
    // A page doesn't bring its own background.
    expect(using(/bg-\S+ min-h-screen|min-h-screen bg-\S+|bg-\[#f\S+\]|className="bg-gray-50( py-12)?"/gi)).toEqual([]);
  });

  const token = (name: string) =>
    css.match(new RegExp(`--color-${name}: (#[0-9a-f]{6});`))?.[1] ?? "missing";

  // How bright a colour is, from 0 to 1, as WCAG measures it.
  const luminance = (hex: string) => {
    const [r, g, b] = [1, 3, 5]
      .map((start) => parseInt(hex.slice(start, start + 2), 16) / 255)
      .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };

  it.each([
    ["ink", "page"],
    ["ink", "tint"],
    ["ink", "sale"],
    ["ink", "hero"],
    ["muted", "page"],
    ["muted", "tint"],
    ["primary", "page"],
    ["primary", "tint"],
    ["primary", "hero"],
  ])("have readable %s text on %s", (text, background) => {
    const [dark, light] = [token(text), token(background)].map(luminance);
    expect((light + 0.05) / (dark + 0.05)).toBeGreaterThanOrEqual(4.5);
  });

  it("have a light header and footer", () => {
    const dark = /\bbg-(slate|gray)-[89]00\b|\bbg-\[#\w+\]|\btext-white\/\d+/g;
    expect(using(dark).filter((found) => found.includes("MainLayout"))).toEqual([]);
  });

  it("have flat colours", () => {
    expect(using(/bg-(linear|radial|gradient)-\S+/g)).toEqual([]);
  });

  it("have three corner sizes", () => {
    expect(using(/\brounded-(3xl|4xl|\[[^\]]+\])|\brounded(?=[\s"`])/g)).toEqual([]);
  });

  it("have one kind of main button", () => {
    // The blue is written once, in .btn-primary.
    expect(using(/\bhover:bg-(primary-dark|slate-800)\b/g)).toEqual([]);
    expect(using(/\bbtn-primary\b/g).length).toBeGreaterThan(15);
  });
});

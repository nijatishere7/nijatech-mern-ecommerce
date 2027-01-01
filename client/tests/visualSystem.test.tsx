import { readdirSync, readFileSync } from "node:fs";
import { fireEvent, render, screen, within } from "@testing-library/react";
import type { ComponentType } from "react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { Product, User } from "@/types";
import { products as sampleCatalog } from "../../server/products.ts";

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
  processor: "Intel Core i7",
  ram: "16GB",
  memory: "512GB SSD",
  screen: "14 inch OLED",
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
  // A cell can hold a second, shorter text for phones.
  const wideText = (cell: Element) =>
    (cell.querySelector(".max-sm\\:hidden") ?? cell).textContent;
  const phoneText = (cell: Element) =>
    (cell.querySelector(".sm\\:hidden") ?? cell).textContent;
  const rows = (text = wideText) =>
    [...document.querySelectorAll("dl > div")].map((row) => [...row.children].map(text));

  const showsEverything = () => {
    expect(rows()).toEqual([
      ["Prosessor", "Intel Core i7"],
      ["RAM", "16GB"],
      ["Yaddaş", "512GB SSD"],
      ["Ekran", "14 inch OLED"],
    ]);
    expect(screen.getByText("-17%")).toBeTruthy();
    expect(screen.getByText("1.000 AZN")).toBeTruthy();
    expect(screen.getByText("1.200 AZN").className).toContain("line-through");
    expect(screen.getByRole("link", { name: "Laptop" })).toBeTruthy();
  };

  it("shows the specs and the old price", async () => {
    const { ProductCard } = await import("@/components/shared");
    await open(() => <ProductCard product={laptop} />);

    showsEverything();
  });

  const openCard = async (changes: Partial<Product>) => {
    const { ProductCard } = await import("@/components/shared");
    await open(() => <ProductCard product={{ ...laptop, ...changes }} />);
  };

  it("has one link and two buttons: the heart and the cart", async () => {
    await openCard({});

    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(screen.getAllByRole("button")).toHaveLength(2);
  });

  it("shows no rating, because the shop has no reviews", async () => {
    await openCard({});

    expect(screen.queryByRole("img", { name: /Reytinq/ })).toBeNull();
    expect(screen.queryByText(/4\.2/)).toBeNull();
  });

  it.each([
    [1140, "-5%"],
    [1125, "-6%"],
    [960, "-20%"],
    [null, null],
  ])("a product of 1200 AZN for %s has the badge %s", async (discountedPrice, badge) => {
    // The badge follows the two prices, also when the saved percentage is missing.
    await openCard({ discountedPrice, discountPercentage: null });

    expect(screen.queryByText(/^-.*%$/)?.textContent ?? null).toBe(badge);
    expect(document.querySelectorAll(".line-through")).toHaveLength(badge ? 1 : 0);
  });

  it("every product of the catalog with an old price has a badge", async () => {
    const { ProductCard } = await import("@/components/shared");
    const catalog = sampleCatalog.map((item, i) => ({ ...item, _id: `c${i}` }) as unknown as Product);
    await open(() => catalog.map((item) => <ProductCard key={item._id} product={item} />));

    const badges = [...document.querySelectorAll("article")].flatMap((card) =>
      card.querySelector(".line-through")
        ? [`${card.querySelector("h3")!.textContent} ${card.textContent!.match(/^-\d+%/)}`]
        : [],
    );
    expect(badges).toEqual([
      "Apple MacBook Air 13 M5 Midnight -17%",
      "Asus ROG Strix G16 -10%",
      "Lenovo Legion 5 -19%",
      "HP OmniBook X Flip 14 -18%",
      "Acer Nitro V 15 -19%",
      "Samsung Odyssey G7 28 -18%",
      "LG UltraGear 27GR75Q-B -16%",
      "Logitech G PRO Mechanical -6%",
      "Sony WH-1000XM6 -18%",
      "SteelSeries Arctis Nova 7 -10%",
    ]);
  });

  const none = { processor: null, ram: null, memory: null, screen: null, vram: null };

  it.each<[string, Partial<Product>, string[][]]>([
    [
      "a laptop, at most four",
      { vram: "8GB" },
      [
        ["Prosessor", "Intel Core i7"],
        ["RAM", "16GB"],
        ["Yaddaş", "512GB SSD"],
        ["Ekran", "14 inch OLED"],
      ],
    ],
    [
      "a graphics card",
      { ...none, vram: "12GB GDDR6X", category: "Graphics Cards" },
      [
        ["VRAM", "12GB GDDR6X"],
        ["Brend", "Acer"],
      ],
    ],
    [
      "headphones, which have none",
      { ...none, brand: "Sony", category: "Headphones" },
      [["Brend", "Sony"]],
    ],
    [
      "a mouse with its own list of specs, at most four",
      {
        ...none,
        category: "Mouses",
        specs: [
          { label: "Sensor", value: "HERO 25K" },
          { label: "Maks. DPI", value: "25 600" },
          { label: "Qoşulma", value: "Simsiz" },
          { label: "Batareya", value: "70 saat" },
          { label: "Çəki", value: "63 q" },
        ],
      },
      [
        ["Sensor", "HERO 25K"],
        ["Maks. DPI", "25 600"],
        ["Qoşulma", "Simsiz"],
        ["Batareya", "70 saat"],
      ],
    ],
    [
      "a monitor, its own field before the list",
      {
        ...none,
        screen: "27 inch 240Hz QHD",
        category: "Monitors",
        specs: [{ label: "Panel", value: "VA" }],
      },
      [
        ["Ekran", "27 inch 240Hz QHD"],
        ["Panel", "VA"],
        ["Brend", "Acer"],
      ],
    ],
  ])("shows the spec rows of %s", async (_name, changes, expected) => {
    await openCard(changes);

    expect(rows()).toEqual(expected);
  });

  it("keeps the heart and shows no cart button when sold out", async () => {
    await openCard({ stock: 0 });

    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Stokda yoxdur" }).disabled).toBe(true);
    expect(screen.queryByRole("button", { name: "Səbətə at" })).toBeNull();
    expect(screen.getByRole("button", { name: /istək siyahısı/ })).toBeTruthy();
  });

  // So that all cards have one height, whatever they hold.
  it("keeps room for two title lines and four spec rows", async () => {
    await openCard({ ...none, category: "Headphones" });

    expect(screen.getByRole("heading", { name: "Laptop" }).className).toContain("sm:min-h-[2lh]");
    expect(document.querySelector("dl")!.className).toContain("sm:min-h-32");
  });

  it("shows the full title and screen outside the home page", async () => {
    const title = "Apple MacBook Air 13 M5 Midnight";
    await openCard({ title, screen: "13.6 düym, 2560×1664, 60 Hz" });

    expect(screen.getByRole("heading", { name: title })).toBeTruthy();
    expect(screen.getByText("13.6 düym, 2560×1664, 60 Hz")).toBeTruthy();
  });

  it("shows the full ports of a monitor outside the home page", async () => {
    const ports = "2 × HDMI 2.1, 1 × DisplayPort 1.4";
    await openCard({ ...none, category: "Monitors", specs: [{ label: "Girişlər", value: ports }] });

    expect(screen.getByText(ports)).toBeTruthy();
  });

  it.each([
    ["SSD", 78],
    ["Keyboards", 76],
    ["Laptops", 88],
  ])("shows a photo of %s at %s%% of the room", async (category, percent) => {
    await openCard({ category });

    const photo = screen.getByRole("img", { name: "Laptop" });
    expect(photo.classList).toContain("w-(--photo)");
    expect(photo.closest(".room")!.classList).toContain(`[--photo:${percent}%]`);
  });

  // Three cards stand in a row from "lg" on; narrower cards have no room for it.
  it("names the cart button only where three cards stand in a row", async () => {
    const { ProductsPageProducts } = await import(
      "@/pages/public/Products/components/ProductsPageProducts"
    );
    const none = () => {};
    await open(() => (
      <ProductsPageProducts products={[laptop]} page={1} pages={1} isFetching={false} onPage={none} onClear={none} />
    ));

    const button = screen.getByRole("button", { name: "Səbətə at" });
    expect(button.closest(".rooms")!.className).toContain("lg:grid-cols-3");
    expect(button.className).toContain("lg:min-w-26");
    expect(button.querySelector("svg")!.classList).toContain("lucide-shopping-cart");
    expect(button.querySelector("svg")!.classList).toContain("lg:hidden");
    expect(screen.getByText("Səbətə at").className).toBe("max-lg:sr-only whitespace-nowrap");

    fireEvent.click(button);

    expect(screen.getByRole("button", { name: "Əlavə edildi" }).className).toContain("lg:min-w-26");
    expect(screen.getByText("Əlavə edildi").className).toBe("sr-only");
  });

  it.each([true, false])("has a round button with a cart elsewhere (home page: %s)", async (isCompact) => {
    const { ProductCard } = await import("@/components/shared");
    await open(() => <ProductCard product={laptop} isCompact={isCompact} />);

    const button = screen.getByRole("button", { name: "Səbətə at" });
    expect(button.className).toContain("sm:size-12");
    expect(button.className).not.toContain("lg:");
    expect(button.querySelector("svg")!.classList).toContain("lucide-shopping-cart");
    expect(button.querySelector("svg")!.classList).not.toContain("lg:hidden");
    expect(screen.getByText("Səbətə at").className).toBe("sr-only");
  });

  it("turns the cart into a tick after adding", async () => {
    await openCard({});

    fireEvent.click(screen.getByRole("button", { name: "Səbətə at" }));

    const button = screen.getByRole<HTMLButtonElement>("button", { name: "Əlavə edildi" });
    expect(button.disabled).toBe(true);
    expect(button.querySelector("svg")!.classList).toContain("lucide-check");
  });

  it("keeps its room when the photo is missing", async () => {
    await openCard({ images: [] });

    expect(screen.getByRole("img", { name: "Laptop" }).closest(".room")).toBeTruthy();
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

  // Four cards stand in a row there, as on the home page.
  const macbook = {
    ...laptop,
    _id: "m1",
    title: "Apple MacBook Air 13 M5 Midnight",
    screen: "13.6 düym, 2560×1664, 60 Hz",
  };
  const showsShortTexts = (card: HTMLElement) => {
    expect(card.querySelector("h3")!.textContent).toBe("Apple MacBook Air 13 M5");
    expect(wideText(within(card).getByText("Ekran").nextElementSibling!)).toBe("13.6 düym, 60 Hz");
  };

  // At 390px a longer value would need a second line.
  it.each([
    ["Laptops", { processor: "Intel Core i7-13650HX" }, "Prosessor", "i7-13650HX"],
    ["Laptops", { processor: "Intel Core Ultra 7 256V" }, "Prosessor", "Ultra 7 256V"],
    ["Laptops", { processor: "Intel Core 7 240H" }, "Prosessor", "Core 7 240H"],
    ["Processors", { processor: "AMD Ryzen 7 9800X3D" }, "Prosessor", "Ryzen 7 9800X3D"],
    ["Laptops", { screen: "15.6 düym, 1920×1080, 165 Hz" }, "Ekran", "15.6″, 165 Hz"],
    ["Monitors", { screen: "26.5 düym, 2560×1440, 240 Hz" }, "Ekran", "26.5″, QHD, 240 Hz"],
    ["Monitors", { screen: "34 düym, 3440×1440, 165 Hz" }, "Ekran", "34″, 3440×1440, 165 Hz"],
    ["Monitors", { specs: [{ label: "Girişlər", value: "2 × HDMI 2.1, 1 × DisplayPort 1.4" }] }, "Girişlər", "2 × HDMI, 1 × DP"],
    ["Graphics Cards", { specs: [{ label: "Qrafik prosessor", value: "NVIDIA GeForce RTX 5060 Ti" }] }, "Qrafik çip", "RTX 5060 Ti"],
    ["Headphones", { specs: [{ label: "Qoşulma", value: "Simsiz (Bluetooth)" }] }, "Qoşulma", "Bluetooth"],
  ])("has a short text for phones: %s %o", async (category, extra, label, value) => {
    await openCard({ processor: null, ram: null, memory: null, screen: null, category, ...extra });

    expect(rows(phoneText)[0]).toEqual([label, value]);
    expect(document.querySelector("dd")!.className).toContain("max-sm:truncate");
  });

  it.each([
    ["Qrafik prosessor", "NVIDIA GeForce RTX 5060 Ti", "RTX 5060 Ti"],
    ["Qrafik prosessor", "AMD Radeon RX 9070 XT", "RX 9070 XT"],
    ["Qoşulma", "Simsiz (2.4 GHz, Bluetooth)", "2.4 GHz, Bluetooth"],
    ["Qoşulma", "Simsiz (2.4 GHz)", "Simsiz (2.4 GHz)"],
    ["Prosessor", "AMD Ryzen 7 7445HS", "AMD Ryzen 7 7445HS"],
  ])("shortens %s %s to %s on narrow cards only", async (label, value, short) => {
    const { getCardSpecs } = await import("@/utils");
    const product = { specs: [{ label, value }] } as Product;

    expect(getCardSpecs(product, true)).toEqual([{ label, value: short }]);
    expect(getCardSpecs(product)).toEqual([{ label, value }]);
  });

  it("has the short texts of the home page in the wishlist", async () => {
    localStorage.setItem("wishlist", JSON.stringify([macbook]));
    const { WishlistPage } = await import("@/pages/public/Wishlist");
    await open(WishlistPage);

    showsShortTexts(screen.getByRole("article"));
  });

  it("has them below the cart too, but the cart row keeps the full title", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json([macbook, { ...macbook, _id: "m2" }])),
    );
    localStorage.setItem("cart_guest", JSON.stringify([{ ...macbook, quantity: 1 }]));
    const { CartPage } = await import("@/pages/public/Cart");
    await open(CartPage);

    const heading = await screen.findByRole("heading", { name: "Apple MacBook Air 13 M5" });
    showsShortTexts(heading.closest("article")!);
    expect(screen.getAllByText("Apple MacBook Air 13 M5 Midnight")).toHaveLength(1);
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

describe("the profile card", () => {
  const address = `Bakı, ${"Nizami".repeat(30)}`;
  const openCard = async () => {
    const { ProfileInfo } = await import("@/pages/public/Profile/ProfileInfo");
    const user = { _id: "u1", name: "Nicat", email: "a@example.com", address } as User;
    await open(() => <ProfileInfo user={user} />);
    return screen.getByRole("region", { name: "Şəxsi məlumatlar" });
  };

  it("shows each fact in a striped row with an icon", async () => {
    const rows = [...(await openCard()).querySelectorAll("dl > div")];

    expect(
      rows.map((row) => ["dt", "dd"].map((tag) => row.querySelector(tag)!.textContent)),
    ).toEqual([
      ["Ad və Soyad", "Nicat"],
      ["Email", "a@example.com"],
      ["Telefon", "Qeyd edilməyib"],
      ["Ünvan", address],
    ]);
    for (const row of rows) {
      expect(row.classList).toContain("odd:bg-row");
      expect(row.querySelector("svg")!.getAttribute("aria-hidden")).toBe("true");
    }
  });

  it("breaks a long address", async () => {
    await openCard();

    expect(screen.getByText(address).classList).toContain("wrap-anywhere");
  });

  it("opens the form from its header", async () => {
    const header = (await openCard()).querySelector("header")!;
    expect(header.classList).toContain("bg-tint");

    fireEvent.click(within(header).getByRole("button", { name: "Redaktə et" }));

    expect(screen.getByRole("dialog", { name: "Məlumatları Redaktə Et" })).toBeTruthy();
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
    expect(css).toMatch(/--color-page: #f1ecef/);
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

  const contrast = (text: string, background: string) =>
    (luminance(background) + 0.05) / (luminance(text) + 0.05);

  it.each(
    ["ink", "muted", "primary"].flatMap((text) =>
      ["page", "tint", "row", "footer"].map((background) => [text, background]),
    ),
  )("have readable %s text on %s", (text, background) => {
    expect(contrast(token(text), token(background))).toBeGreaterThanOrEqual(4.5);
  });

  it("keep ink readable on every scene", () => {
    const scenes = css
      .match(/\.(stage|wall|rooms?)\b[^{}]*\{[^}]*\}/g)!
      .join()
      .match(/#[0-9a-f]{6}/g)!;
    // 4 of the stage, 2 of its arch, 2 for each of the 5 rooms.
    expect(new Set(scenes).size).toBeGreaterThanOrEqual(16);
    scenes.forEach((hex) => expect(contrast(token("ink"), hex)).toBeGreaterThanOrEqual(4.5));
  });

  it("have nothing left of the blue and yellow look", () => {
    const all = readdirSync("src", { recursive: true, encoding: "utf8" })
      .filter((file) => /\.(tsx?|css)$/.test(file))
      .map((file) => readFileSync(`src/${file}`, "utf8"))
      .join();
    expect(
      all.match(/#(1448cc|0f379e|3b82f6|ffcb2e|ffd65c)|\b(bg|text)-(sale|hero)\b/gi),
    ).toBeNull();
  });

  it("have no text under 13px", () => {
    expect(css).toMatch(/--text-xs: 0\.8125rem/);
    expect(using(/text-\[([0-9]|1[0-2])px\]/g)).toEqual([]);
  });

  it("have no dark blocks", () => {
    expect(using(/\bbg-(slate|gray)-[89]00\S*|\bbg-\[#\w+\]/g)).toEqual([]);
    // White text with some transparency only makes sense on a dark block.
    expect(using(/\btext-white\/\d+/g)).toEqual([]);
  });

  it("take their colours from the tokens", () => {
    // Green, amber and red may stay: they say that something is good or bad.
    expect(
      using(/\b(bg|text|border|ring|shadow)-(blue|indigo|purple|orange|yellow)-\d+\S*|\b(text|border)-\[#\w+\]/g),
    ).toEqual([]);
  });

  it("have no cold greys in the shop", () => {
    const shop = using(/\b(text|bg|border|divide)-(gray|slate)-\d+/g).filter((found) => !/admin/i.test(found));
    expect(shop).toEqual([]);
  });

  it("have a stage behind the home page slider", () => {
    expect(using(/\bstage\b/g).filter((found) => /[\\/]Home[\\/]/.test(found))).not.toEqual([]);
  });

  it("have flat colours", () => {
    expect(using(/bg-(linear|radial|gradient)-\S+/g)).toEqual([]);
  });

  it("take their corners from the theme", () => {
    expect(using(/\brounded-(3xl|4xl|\[[^\]]+\])|\brounded(?=[\s"`])/g)).toEqual([]);
  });

  // Without it the column grows with a long word, and the page slides sideways.
  it("give every list of cards a column that can't outgrow a phone", () => {
    const lists = using(/\brooms grid grid-cols-\d+ sm:grid-cols-2\b[^"`]*/g);
    expect(lists).toHaveLength(4);
    expect(lists.filter((list) => !/ grid-cols-1 /.test(list))).toEqual([]);
  });

  it("have no list where every second card hangs lower", () => {
    expect(using(/\bstaggered\b/g)).toEqual([]);
  });

  it("have one kind of main button", () => {
    // The colour is written once, in .btn-primary.
    expect(using(/\bhover:bg-(primary-dark|slate-800)\b/g)).toEqual([]);
    expect(using(/\bbtn-primary\b/g).length).toBeGreaterThan(15);
  });
});

import { readdirSync, readFileSync } from "node:fs";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { ComponentType } from "react";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { products as sampleCatalog } from "../../server/products.ts";

const product = (id: string, extra: object = {}) => ({
  _id: id,
  title: `Laptop ${id}`,
  price: 1000,
  discountedPrice: null,
  description: "A laptop",
  rating: 3,
  images: ["/l.png"],
  brand: "Acer",
  category: "Laptops",
  stock: null,
  ...extra,
});
const products = [
  product("p1"),
  product("p2", { rating: 5 }),
  product("p3"),
  product("p4", { discountedPrice: 900, discountPercentage: 9.6 }),
  product("p5"),
];

let catalog = products;
let productsFail = false;
let sent: string[];

beforeEach(() => {
  catalog = products;
  productsFail = false;
  sent = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (request: Request) => {
      if (request.method !== "GET") sent.push(`${request.method} ${request.url}`);
      let data: object = catalog;
      if (request.url.endsWith("/category-counts")) data = { Laptops: 5 };
      if (request.method !== "GET") data = { _id: "u1", name: "Nicat", role: "admin" };
      return new Response(JSON.stringify(data), {
        status: productsFail && request.url.endsWith("/products") ? 500 : 200,
        headers: { "Content-Type": "application/json" },
      });
    }),
  );
});

const open = async (Page: ComponentType, path = "/") => {
  const { store } = await import("@/redux/store");
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="*" element={<Page />} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  );
  return store;
};
const signIn = () =>
  localStorage.setItem(
    "userInfo",
    JSON.stringify({ _id: "u1", name: "Nicat", email: "a@example.com", role: "admin" }),
  );

describe("the home page", () => {
  const openHome = async () => {
    const { HomePage } = await import("@/pages/public/Home/HomePage");
    await open(HomePage);
    await waitFor(() => expect(slides()).toHaveLength(3));
  };
  const slides = () => [...document.querySelectorAll(".mySwiper .swiper-slide")];
  const slideTitles = () => slides().map((slide) => slide.querySelector("h2")!.textContent);

  it("has one main heading", async () => {
    await openHome();

    expect(document.querySelectorAll("h1")).toHaveLength(1);
    expect(document.querySelector("h1")!.textContent).toMatch(/Nijatech/);
  });

  it("has one button per slide, and an offer only on a cheaper product", async () => {
    await openHome();

    slides().forEach((slide) =>
      expect(slide.querySelectorAll('a[href^="/product/"]:not([aria-hidden])')).toHaveLength(1),
    );
    expect(slides().map((slide) => slide.textContent!.includes("Endirim"))).toEqual([
      true,
      false,
      false,
    ]);
    expect(slides()[0].textContent).toContain("Endirim -10%");
    expect(document.body.textContent).not.toMatch(/Yeni Təklif/);
  });

  it("shows the products with a discount from 7% in the slider", async () => {
    catalog = [6.9, 7, null, 12, 8, 9].map((discountPercentage, i) =>
      product(`d${i}`, { discountedPrice: discountPercentage && 900, discountPercentage }),
    );
    await openHome();

    expect(slideTitles()).toEqual(["Laptop d1", "Laptop d3", "Laptop d4"]);
  });

  it("fills the slider with other products when there are few offers", async () => {
    await openHome();

    expect(slideTitles()).toEqual(["Laptop p4", "Laptop p1", "Laptop p2"]);
  });

  // The bottom of the text is fixed, so a long title grows upwards.
  it("keeps the button and price in one place on every slide", async () => {
    await openHome();

    slides().forEach((slide) => {
      const title = slide.querySelector("h2")!;
      const offer = slide.querySelector(".btn-primary")!.parentElement!;
      expect(title.className).toContain("line-clamp-3");
      expect(title.nextElementSibling!.className).toContain("line-clamp-3");
      expect(offer.parentElement!.className).toContain("md:justify-end");
      // Low enough to stand on the floor, high enough to clear the dots.
      expect(offer.parentElement!.className).toContain("md:pb-14");
      expect(offer.nextElementSibling).toBeNull();
      // Phones: at the end of a block with room for the longest text.
      expect(offer.className).toContain("mt-auto");
      expect(offer.parentElement!.className).toContain("min-h-71");
      for (const text of [title, title.nextElementSibling!])
        expect(text.className).toContain("max-md:line-clamp-2");
      expect(offer.textContent).toContain("AZN");
    });
  });

  const sample = (title: string, extra: object = {}) => {
    const found = sampleCatalog.find((item) => item.title === title)!;
    return product(title, { ...found, ...extra });
  };

  it("shows a laptop, a monitor and headphones in the slider, with short texts", async () => {
    catalog = sampleCatalog.map(({ title }) =>
      sample(title, {
        discountPercentage: Number(sampleCatalog.find((item) => item.title === title)!.discountPercentage),
      }),
    );
    await openHome();

    expect(slideTitles()).toEqual([
      "Apple MacBook Air 13 M5 Midnight",
      "Samsung Odyssey G7 28",
      "Sony WH-1000XM6",
    ]);
    expect(slides().map((slide) => slide.querySelector("h2 + p")!.textContent)).toEqual([
      "M5 çipli, 1.23 kq çəkisi olan nazik noutbuk.",
      "4K təsviri və 144 Hz tezliyi birləşdirən 28 düymlük oyun monitoru.",
      "Ətraf səs-küyünü aktiv azaldan, qatlanan simsiz qulaqlıq.",
    ]);
    expect(slides().every((slide) => slide.textContent!.includes("Endirim"))).toBe(true);
  });

  it("fills the slider with other offers when a category has none", async () => {
    catalog = [
      product("p1", { discountedPrice: 900, discountPercentage: 10 }),
      product("p2", { discountedPrice: 900, discountPercentage: 10 }),
      product("m1", { category: "Monitors" }),
      product("h1", { category: "Headphones", discountedPrice: 900, discountPercentage: 10 }),
    ];
    await openHome();

    expect(slideTitles()).toEqual(["Laptop p1", "Laptop h1", "Laptop p2"]);
  });

  it("shortens the titles and the screens of the cards", async () => {
    catalog = [
      sample("Apple MacBook Air 13 M5 Midnight"),
      sample("HP OmniBook X Flip 14"),
      sample("Samsung Odyssey G7 28"),
    ];
    await openHome();

    const wide = (cell: Element) =>
      (cell.querySelector(".max-sm\\:hidden") ?? cell).textContent;
    const cards = screen.getAllByRole("article").map((card) => [
      card.querySelector("h3")!.textContent,
      wide(within(card).getByText("Ekran").nextElementSibling!),
    ]);
    expect(cards).toEqual([
      ["Apple MacBook Air 13 M5", "13.6 düym, 60 Hz"],
      ["HP OmniBook X Flip 14", "14 düym, 60 Hz"],
      ["Samsung Odyssey G7 28", "28 düym, 144 Hz"],
    ]);
    expect(screen.getByText("Girişlər").nextElementSibling!.textContent).toBe("2 × HDMI, 1 × DP");
  });

  it("keeps the hidden slides out of the tab order", async () => {
    await openHome();

    expect(slides().map((slide) => slide.firstElementChild!.hasAttribute("inert"))).toEqual([
      false,
      true,
      true,
    ]);
  });

  it("shows every category at once", async () => {
    await openHome();

    expect(document.querySelectorAll('a[href^="/products?category="]')).toHaveLength(9);
    expect(screen.queryByRole("button", { name: /kateqoriyalar/ })).toBeNull();
  });

  it("shows six brands below the products", async () => {
    await openHome();

    const brands = screen.getByRole("heading", { name: "Brendlər" });
    const lastCard = screen.getAllByRole("article").at(-1)!;
    expect(lastCard.compareDocumentPosition(brands)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    const links = [...document.querySelectorAll('a[href^="/products?brand="]')];
    expect(links).toHaveLength(6);
    // One product alone makes an empty-looking page.
    for (const link of links) {
      const brand = link.getAttribute("href")!.split("=")[1];
      expect(sampleCatalog.filter((item) => item.brand === brand).length).toBeGreaterThan(1);
    }

    const asus = screen.getByRole("link", { name: "Asus" });
    expect(asus.getAttribute("href")).toBe("/products?brand=Asus");
    expect(asus.getAttribute("lang")).toBe("en");
    expect(asus.querySelector("img")!.getAttribute("src")).toBe("/images/brands/asus.svg");
    // The logo of MSI is a dragon without letters.
    const msi = screen.getByRole("link", { name: "MSI" });
    expect(msi.textContent).toBe("MSI");
    expect(msi.querySelector("img")!.getAttribute("src")).toBe("/images/brands/msi.svg");
    expect(screen.getByRole("link", { name: "Bütün brendlər" }).getAttribute("href")).toBe("/brands");
  });

  it("names the lists after what they show", async () => {
    const { HomePageProducts } = await import("@/pages/public/Home/components");
    await open(HomePageProducts);
    const titles = () => screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent);

    await waitFor(() => expect(titles()).toEqual(["Laptop p4"]));
    fireEvent.click(screen.getByRole("button", { name: "Yeni məhsullar" }));
    expect(titles()[0]).toBe("Laptop p5");
    // No list by rating: the shop has no reviews.
    const tabs = screen.getByRole("button", { name: "Yeni məhsullar" }).parentElement!;
    expect([...tabs.children].map((tab) => tab.textContent)).toEqual([
      "Endirimlər",
      "Yeni məhsullar",
    ]);
  });

  it("keeps the last of the eight discounts for headphones", async () => {
    catalog = sampleCatalog.map(({ title }) => sample(title));
    await openHome();

    const titles = screen.getAllByRole("article").map((card) => card.querySelector("h3")!.textContent);
    expect(titles).toHaveLength(8);
    expect(titles.slice(4)).toEqual([
      "Acer Nitro V 15",
      "Samsung Odyssey G7 28",
      "LG UltraGear 27GR75Q-B",
      "Sony WH-1000XM6",
    ]);
  });

  const desk = [
    product("m1", { category: "Monitors", stock: 0 }),
    product("m2", { category: "Monitors" }),
    product("k1", { category: "Keyboards" }),
    product("s1", { category: "Mouses" }),
  ];

  it("offers the first available monitor, keyboard and mouse", async () => {
    catalog = [...products, ...desk];
    await openHome();

    const links = within(screen.getByRole("region", { name: "Masa üçün" })).getAllByRole("link");
    expect(links.map((link) => link.getAttribute("href"))).toEqual([
      "/product/m2",
      "/product/k1",
      "/product/s1",
    ]);
  });

  it("hides that offer when one of the three is missing", async () => {
    catalog = [...products, ...desk.slice(0, 3)];
    await openHome();

    expect(screen.queryByRole("region", { name: "Masa üçün" })).toBeNull();
  });

  it("ends with four facts about buying here", async () => {
    await openHome();

    const facts = within(screen.getByRole("list", { name: "Xidmətlər" })).getAllByRole("listitem");
    expect(facts.map((fact) => [...fact.children].map((line) => line.textContent))).toEqual([
      ["Çatdırılma 10 AZN", "500 AZN-dən yuxarı pulsuz"],
      ["12–24 ay rəsmi zəmanət", "Talon məhsulla birlikdə verilir"],
      ["14 gün ərzində qaytarma", "Qablaşdırma zədələnməyibsə"],
      ["Çatdırılanda ödəniş", "Onlayn kart: tezliklə"],
    ]);
  });
});

describe("the footer", () => {
  it("links to the brands", async () => {
    const { Footer } = await import("@/components/layouts/MainLayout/Footer/Footer");
    await open(Footer);

    expect(screen.getByRole("link", { name: "Brendlər" }).getAttribute("href")).toBe("/brands");
  });
});

describe("the brands page", () => {
  const BRANDS = [
    "Acer", "AMD", "Apple", "Asus", "Corsair", "Dell", "G.Skill", "Gigabyte", "HP", "Intel",
    "Kingston", "Lenovo", "LG", "Logitech", "MSI", "NVIDIA", "Rampage", "Razer", "Samsung",
    "Sony", "SteelSeries", "Western Digital",
  ];

  beforeEach(() => {
    catalog = ["Acer", "Logitech", "Acer", "Western Digital", "Rampage", "Noname"].map((brand, index) =>
      product(`p${index}`, { brand }),
    );
  });

  const openBrands = async () => {
    const { BrandsPage } = await import("@/pages/public/Brands/BrandPage");
    await open(BrandsPage);
  };

  it("shows every brand of the shop once", async () => {
    await openBrands();

    const link = await screen.findByRole("link", { name: /Western Digital/ });
    expect(link.getAttribute("href")).toBe("/products?brand=Western%20Digital");
    expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(5);
    for (const name of ["Acer", "Logitech", "Noname", "Rampage", "Western Digital"])
      expect(screen.getByRole("heading", { level: 2, name })).toBeTruthy();
  });

  it.each([
    ["a logo that holds the name", "Acer", "2 məhsul", "/images/brands/acer.svg", "Acer"],
    [
      "a symbol with the name",
      "Western Digital",
      "Western Digital1 məhsul",
      "/images/brands/western-digital.svg",
      "",
    ],
    ["the logo of Rampage", "Rampage", "1 məhsul", "/images/brands/rampage.svg", "Rampage"],
    ["the name alone, without a logo", "Noname", "Noname1 məhsul", undefined, undefined],
  ])("shows %s, and the number of products", async (_name, brand, text, src, alt) => {
    await openBrands();

    const link = await screen.findByTitle(brand);
    expect(link.textContent).toBe(text);
    expect(link.getAttribute("aria-label")).toMatch(new RegExp(`^${brand}, \\d məhsul$`));
    const logo = link.querySelector("img");
    expect(logo?.getAttribute("src")).toBe(src);
    expect(logo?.getAttribute("alt")).toBe(alt);
  });

  it("shows the letters on phones only while one is chosen", async () => {
    await openBrands();
    const letter = await screen.findByRole("button", { name: "A" });
    const all = screen.getByRole("button", { name: "Hamısı" });
    expect(all.parentElement!.className).toContain("max-md:hidden");

    fireEvent.click(letter);

    expect(all.parentElement!.className).not.toContain("max-md:hidden");
  });

  it("repeats the name only below a logo without it", async () => {
    const { showsBrandName } = await import("@/utils");

    expect(BRANDS.filter(showsBrandName)).toEqual([
      "Apple", "Corsair", "Kingston", "MSI", "NVIDIA", "Razer", "SteelSeries",
      "Western Digital",
    ]);
  });

  it("has a logo for every brand of the sample catalog", async () => {
    const { getBrandLogo } = await import("@/utils");

    expect(sampleCatalog.map(({ brand }) => brand).filter((brand) => !getBrandLogo(brand))).toEqual([]);
    expect(sampleCatalog.filter(({ brand }) => !BRANDS.includes(brand))).toEqual([]);
  });

  it("has a file in one colour for every logo", async () => {
    const { getBrandLogo } = await import("@/utils");

    expect(BRANDS.filter((brand) => !getBrandLogo(brand))).toEqual([]);
    const files = BRANDS.flatMap((brand) => getBrandLogo(brand)?.split("/").at(-1) ?? []);
    expect(readdirSync("public/images/brands").sort()).toEqual(files.sort());
    for (const file of files) {
      const svg = readFileSync(`public/images/brands/${file}`, "utf8");
      expect(svg.match(/(?:fill|stop-color)="[^"]*"/g)).toEqual(['fill="#2a1f2b"']);
    }
  });

  it("offers to try again when the brands don't load", async () => {
    productsFail = true;
    await openBrands();

    const retry = await screen.findByRole("button", { name: /yenidən/i });
    productsFail = false;
    fireEvent.click(retry);

    expect(await screen.findByText("Noname")).toBeTruthy();
  });

  it("writes capital letters of a brand in English", async () => {
    await openBrands();

    // In Azerbaijani "i" becomes "İ".
    expect((await screen.findByText("Noname")).closest("[lang]")!.getAttribute("lang")).toBe("en");
  });
});

describe("contacts and links", () => {
  it("the questions page has working contacts only", async () => {
    const { FaqPage } = await import("@/pages/public/Faq/FaqPage");
    await open(FaqPage);

    expect(screen.getByRole("link", { name: "+994 70 892 86 45" }).getAttribute("href")).toBe(
      "tel:+994708928645",
    );
    expect(screen.getByRole("link", { name: "azwebss@gmail.com" }).getAttribute("href")).toBe(
      "mailto:azwebss@gmail.com",
    );
    expect(screen.queryByText("Canlı Dəstək")).toBeNull();
    // Splits only when it doesn't fit.
    expect(screen.getByText("azwebss@gmail.com").className).not.toContain("break-all");
  });

  it("the menus name the discounts without a moving dot", async () => {
    const { Navbar } = await import("@/components/layouts/MainLayout/Header/Navbar");
    await open(Navbar);

    const links = [...document.querySelectorAll('a[href="/products?discount=true"]')];
    expect(links.map((link) => link.innerHTML)).toEqual(["Endirimlər", "Endirimlər"]);
  });

  it("the phone and the hours are in the footer only", async () => {
    const { MainLayout } = await import("@/components/layouts/MainLayout/MainLayout");
    await open(MainLayout);

    expect(screen.getAllByRole("link", { name: "+994 70 892 86 45" })).toHaveLength(1);
    expect(screen.getByText("Hər gün: 09:00 - 21:00").closest("footer")).toBeTruthy();
  });

  it.each([
    ["/auth", true],
    ["/auth/", true],
    ["/faq", false],
  ])("the footer on phones: %s, hidden %s", async (path, isHidden) => {
    const { MainLayout } = await import("@/components/layouts/MainLayout/MainLayout");
    await open(MainLayout, path);

    const layout = document.querySelector("footer")!.parentElement!;
    expect(layout.className.includes("max-sm:[&>footer]:hidden")).toBe(isHidden);
  });

  it("the footer has links to pages, not buttons", async () => {
    const { Footer } = await import("@/components/layouts/MainLayout/Footer/Footer");
    await open(Footer);

    expect(screen.queryAllByRole("button")).toEqual([]);
    expect(screen.getByRole("link", { name: "Noutbuklar" }).getAttribute("href")).toBe(
      "/products?category=Laptops",
    );
    expect(screen.getByRole("link", { name: "Zəmanət şərtləri" }).getAttribute("href")).toBe(
      "/warranty",
    );
  });

  it("the first link of a page skips the menu", async () => {
    const { MainLayout } = await import("@/components/layouts/MainLayout/MainLayout");
    await open(MainLayout);

    const [first] = screen.getAllByRole("link");
    expect(first.textContent).toBe("Əsas məzmuna keç");
    fireEvent.click(first);
    expect(document.activeElement).toBe(screen.getByRole("main"));
  });
});

describe("the admin panel", () => {
  const openLayout = async () => {
    signIn();
    const { AdminLayout } = await import("@/components/layouts/AdminLayout/AdminLayout");
    await open(AdminLayout, "/admin/users");
  };

  it("closes the menu with Escape and returns to its button", async () => {
    await openLayout();
    const opener = screen.getByRole("button", { name: "Menyunu aç" });
    opener.focus();
    fireEvent.click(opener);
    const menu = screen.getByRole("dialog", { name: "Menyu" });
    // A browser can't focus a menu whose visibility is still changing.
    expect(menu.className).not.toMatch(/transition-\S*visibility/);
    expect(menu.contains(document.activeElement)).toBe(true);

    fireEvent.keyDown(menu, { key: "Escape" });

    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(opener);
  });

  it("counts the products without a made-up limit", async () => {
    await openLayout();

    const box = screen.getByText("Məhsul Portfeli").parentElement!;
    expect(await within(box).findByText("5 məhsul")).toBeTruthy();
    expect(document.body.textContent).not.toMatch(/200|%/);
  });

  it("saves the settings with Enter", async () => {
    signIn();
    const { SettingsPage } = await import("@/pages/admin/Settings/Settings");
    await open(SettingsPage);

    // What a browser does for Enter in a field of a form.
    const { form } = screen.getByLabelText<HTMLInputElement>("Tam Adınız");
    form!.requestSubmit();

    await waitFor(() => expect(sent).toHaveLength(1));
  });
});

describe("the texts and styles", () => {
  const files = readdirSync("src", { recursive: true, encoding: "utf8" })
    .filter((file) => file.endsWith(".tsx"))
    .map((file) => ({ file, text: readFileSync(`src/${file}`, "utf8") }));
  const using = (pattern: RegExp) =>
    files.flatMap(({ file, text }) =>
      (text.match(pattern) ?? []).map((found) => `${file}: ${found}`),
    );

  it("have no letters under 12px", () => {
    expect(using(/text-\[([0-9]|1[01])px\]/g)).toEqual([]);
  });

  it("promise only what the shop has", () => {
    // No pickup points, no pages on social networks, one contact address.
    expect(using(/Məntəqə|məntəqə|mağazalarımızdan|Səməd Vurğun/g)).toEqual([]);
    expect(using(/Onlayn mağaza · Azərbaycan/g)).toHaveLength(1);
    expect(using(/(instagram|facebook|youtube)\.com|info@nijatech\.az/g)).toEqual([]);
  });

  it("name the same warranty on both pages", () => {
    const pages = using(/12 aydan 24 aya qədər/g);
    expect(pages).toHaveLength(2);
    expect(using(/1 ildən 3 ilə/g)).toEqual([]);
  });

  it("are formal and in Azerbaijani", () => {
    expect(using(/Karqo|unutmusan\?|alt="Profile"/g)).toEqual([]);
  });

  it("stop moving when the visitor asked for less motion", () => {
    expect(readFileSync("src/App.css", "utf8")).toMatch(/prefers-reduced-motion: reduce/);
    expect(using(/disableForReducedMotion/g)).toHaveLength(1);
  });
});

import { readFileSync } from "node:fs";
import { configure, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { InternalAxiosRequestConfig } from "axios";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const admin = { _id: "a1", name: "Admin", email: "admin@example.com", role: "admin" };
const product = {
  _id: "p1",
  title: "Swift",
  price: 100,
  discountedPrice: 33.33,
  discountPercentage: 66.7,
  description: "x",
  rating: 4.8,
  images: ["/1.png", "/2.png"],
  brand: "Acer",
  category: "Laptops",
};
const order = {
  _id: "64b0000000000000000abcde",
  user: { _id: "u1", name: "Aysel" },
  orderItems: [{ name: "Swift", qty: 1, price: 100, image: "/1.png" }],
  totalPrice: 100,
  status: "processing",
  createdAt: "2026-03-05T10:00:00Z",
};
const list = { total: 1, page: 1, pages: 2 };
const answers: Record<string, unknown> = {
  "/products": [product, { ...product, _id: "p2", title: "Nitro" }],
  "/products/p1": product,
  "/products/search": { products: [product], ...list },
  "/products/category-counts": { Laptops: 2 },
  "/products/brands": { Laptops: ["Acer"] },
  "/orders/search": { orders: [order], counts: {}, ...list },
  "/users/search": {
    users: [{ ...admin, _id: "u1", name: "Aysel", role: "user", createdAt: order.createdAt }],
    counts: { user: 1, admin: 1 },
    ...list,
  },
  "/admin/stats": {
    revenue: 1,
    orders: 1,
    users: 1,
    products: 1,
    soldOut: 0,
    discounted: 0,
    thisMonth: { revenue: 1, orders: 1, users: 1 },
    sales: [],
  },
  "/admin/notifications": {
    notifications: [{ _id: order._id, type: "order", name: "Aysel", createdAt: order.createdAt }],
    ...list,
  },
};

// These tests load every page of the site. The first load is slow on a busy
// computer, so it happens here and not inside the first test.
beforeAll(async () => {
  configure({ asyncUtilTimeout: 4000 });
  const pages = import.meta.glob("/src/pages/**/*.tsx");
  await Promise.all(Object.values(pages).map((load) => load()));
}, 60_000);

const signIn = () => localStorage.setItem("userInfo", JSON.stringify(admin));

beforeEach(() => {
  document.title = "";
  vi.stubGlobal(
    "fetch",
    vi.fn(async (request: Request) => {
      const path = new URL(request.url).pathname.replace("/api", "");
      return new Response(JSON.stringify(answers[path] ?? {}), {
        headers: { "Content-Type": "application/json" },
      });
    }),
  );
});

const open = async (path: string) => {
  const { default: API } = await import("@/api/axios");
  API.defaults.adapter = async (config: InternalAxiosRequestConfig) => ({
    data: [order],
    status: 200,
    statusText: "OK",
    headers: {},
    config,
  });
  const { store } = await import("@/redux/store");
  const { PublicRouter } = await import("@/routes/PublicRouter");
  const { AdminRouter } = await import("@/routes/AdminRouter");
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/*" element={<PublicRouter />} />
          <Route path="/admin/*" element={<AdminRouter />} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  );
  await waitFor(() => expect(document.querySelector("main")).toBeTruthy());
  await waitFor(() => expect(screen.queryAllByText(/yüklənir/i)).toEqual([]));
};

// Everything a screen reader would announce without a name.
const unnamed = () =>
  [
    ...document.querySelectorAll<HTMLElement & { labels?: NodeList }>(
      "a[href], button, input, select, textarea",
    ),
  ]
    .filter(
      (element) =>
        !element.getAttribute("aria-label") &&
        !element.title &&
        !element.textContent.trim() &&
        !element.labels?.length &&
        !element.querySelector("img[alt]:not([alt=''])"),
    )
    .map((element) => element.outerHTML.slice(0, 160));

const saveCart = () =>
  localStorage.setItem(
    "cart_a1",
    JSON.stringify([{ _id: "p1", title: "Swift", price: 33.33, image: "/1.png", quantity: 3 }]),
  );

const PAGES = [
  ["/", "Nijatech"],
  ["/products", "Bütün məhsullar | Nijatech"],
  ["/product/p1", "Swift | Nijatech"],
  ["/cart", "Səbət | Nijatech"],
  ["/wishlist", "İstək siyahısı | Nijatech"],
  ["/checkout", "Sifarişin rəsmiləşdirilməsi | Nijatech"],
  ["/profile", "Profil | Nijatech"],
  ["/faq", "Tez-tez verilən suallar | Nijatech"],
  ["/warranty", "Zəmanət şərtləri | Nijatech"],
  ["/delivery-payment", "Çatdırılma və ödəniş | Nijatech"],
  ["/brands", "Brendlər | Nijatech"],
  ["/forgot-password", "Şifrənin bərpası | Nijatech"],
  ["/reset-password/x", "Yeni şifrə | Nijatech"],
  ["/nowhere", "Səhifə tapılmadı | Nijatech"],
  ["/admin", "İdarə paneli | Nijatech"],
  ["/admin/users", "İstifadəçilər | Nijatech"],
  ["/admin/products", "Məhsullar | Nijatech"],
  ["/admin/orders", "Sifarişlər | Nijatech"],
  ["/admin/settings", "Ayarlar | Nijatech"],
  ["/admin/notifications", "Bildirişlər | Nijatech"],
  ["/admin/help-center", "Yardım Mərkəzi | Nijatech"],
];

describe("every page", () => {
  it.each(PAGES)("%s names its controls and has a title", async (path, title) => {
    signIn();
    saveCart();
    localStorage.setItem("wishlist_a1", JSON.stringify([product]));
    await open(path);

    await waitFor(() => expect(document.title.startsWith(title)).toBe(true));
    expect(unnamed()).toEqual([]);
    expect(document.querySelectorAll("main")).toHaveLength(1);
  });

  const SCENES = ["/", "/products", "/product/p1", "/cart", "/profile"];
  it.each(SCENES)("text on the scenes of %s is dark enough", async (path) => {
    signIn();
    saveCart();
    await open(path);

    const scenes = [...document.querySelectorAll(".stage, .wall")];
    expect(scenes).not.toEqual([]);
    const pale = scenes
      .flatMap((scene) => [...scene.querySelectorAll("*")])
      .filter((el) => !el.closest(".bg-white"))
      .filter((el) =>
        [...el.classList].some((name) => /^text-(muted|green|red|amber|gray|slate)/.test(name)),
      );
    expect(pale.map((el) => el.outerHTML.slice(0, 120))).toEqual([]);
  });

  it("the login and sign-up forms name their fields", async () => {
    await open("/auth");
    expect(document.title).toBe("Giriş | Nijatech");
    fireEvent.click(screen.getByRole("button", { name: "Qeydiyyat" }));

    expect(unnamed()).toEqual([]);
    for (const label of ["Ad Soyad", "Email", "Şifrə", "Şifrə Təkrarı"]) {
      expect(screen.getByLabelText(label).tagName).toBe("INPUT");
    }
  });

  it.each(["orders", "settings"])("the profile names the controls of %s", async (tab) => {
    signIn();
    await open(`/profile?tab=${tab}`);

    expect(unnamed()).toEqual([]);
  });

  it("the product form says which photos suit the shop", async () => {
    signIn();
    await open("/admin/products");
    fireEvent.click(screen.getByRole("button", { name: "Yeni Məhsul" }));

    const advice = await screen.findByText("Şəffaf fonlu şəkil (PNG və ya WebP) istifadə edin");
    expect(screen.getByLabelText("Şəkil URL 1").getAttribute("aria-describedby")).toBe(advice.id);
  });

  it("the document says it is Azerbaijani and describes the shop", () => {
    const html = new DOMParser().parseFromString(readFileSync("index.html", "utf8"), "text/html");

    expect(html.documentElement.lang).toBe("az");
    expect(html.querySelector<HTMLMetaElement>("meta[name=description]")!.content.length).toBeGreaterThan(50);
    // A relative address breaks on pages such as /product/1.
    expect(html.querySelector("link[rel=icon]")!.getAttribute("href")).toBe("/logo.webp");
  });
});

describe("windows over the page", () => {
  const isOpen = (dialog: HTMLElement) => dialog.isConnected && !dialog.closest("[inert]");

  const expectDialog = async (openButton: HTMLElement, name: string) => {
    openButton.focus();
    fireEvent.click(openButton);
    const dialog = await screen.findByRole("dialog", { name });

    expect(isOpen(dialog)).toBe(true);
    expect(dialog.contains(document.activeElement)).toBe(true);
    expect(document.body.style.overflow).toBe("hidden");
    expect(unnamed()).toEqual([]);

    // Tab stays inside.
    const controls = dialog.querySelectorAll<HTMLButtonElement>(
      "a[href], button, input, select, textarea",
    );
    const last = [...controls].filter((control) => !control.disabled).at(-1)!;
    last.focus();
    fireEvent.keyDown(last, { key: "Tab" });
    expect(document.activeElement).toBe(controls[0]);
    fireEvent.keyDown(controls[0], { key: "Tab", shiftKey: true });
    expect(document.activeElement).toBe(last);

    fireEvent.keyDown(last, { key: "Escape" });
    expect(isOpen(dialog)).toBe(false);
    expect(document.activeElement).toBe(openButton);
    expect(document.body.style.overflow).not.toBe("hidden");
  };

  it("the menu", async () => {
    await open("/faq");
    await expectDialog(screen.getByRole("button", { name: "Menyunu aç" }), "Menyu");
  });

  it("the phone filters", async () => {
    await open("/products");
    await expectDialog(screen.getByRole("button", { name: "Filtrlər" }), "Filtrlər");
  });

  it("the profile form", async () => {
    signIn();
    await open("/profile");
    await expectDialog(screen.getByRole("button", { name: "Redaktə et" }), "Məlumatları Redaktə Et");
  });

  it("the product form", async () => {
    signIn();
    await open("/admin/products");
    await expectDialog(screen.getByRole("button", { name: "Yeni Məhsul" }), "Yeni Məhsul Əlavə Et");
  });

  it("the order details", async () => {
    signIn();
    await open("/admin/orders");
    await expectDialog(screen.getByRole("button", { name: "Sifarişə bax" }), "Sifariş Detalları");
  });

  it("the phone filters stay open until the shopper closes them", async () => {
    await open("/products");
    fireEvent.click(screen.getByRole("button", { name: "Filtrlər" }));
    const dialog = screen.getByRole("dialog", { name: "Filtrlər" });

    fireEvent.click(within(dialog).getByRole("button", { name: "Noutbuklar" }));
    fireEvent.click(await within(dialog).findByLabelText("Acer"));
    expect(isOpen(dialog)).toBe(true);

    fireEvent.click(within(dialog).getByRole("button", { name: "1 məhsulu göstər" }));
    expect(isOpen(dialog)).toBe(false);
  });
});

describe("states that were only visible as a colour or not at all", () => {
  it("the heart on the product page shows that the product is saved", async () => {
    await open("/product/p1");
    const heart = screen.getByRole("button", { name: "İstək siyahısına əlavə et" });
    const fill = () => heart.querySelector("svg")!.getAttribute("fill");
    expect([heart.getAttribute("aria-pressed"), fill()]).toEqual(["false", "none"]);

    fireEvent.click(heart);

    expect([heart.getAttribute("aria-pressed"), fill()]).toEqual(["true", "currentColor"]);
  });

  it("a question says whether its answer is open", async () => {
    await open("/faq");
    const question = screen.getByRole("button", { name: "Kreditlə satış mümkündür?" });
    const answer = screen.getByText(/Kreditlə satış hələ aktiv deyil/);
    expect(question.getAttribute("aria-expanded")).toBe("false");
    expect(answer.closest("[inert]")).toBeTruthy();

    fireEvent.click(question);

    expect(question.getAttribute("aria-expanded")).toBe("true");
    expect(answer.closest("[inert]")).toBeNull();
  });
});

describe("prices", () => {
  it("are rounded and written one way", async () => {
    const { formatPrice } = await import("@/utils");

    expect([99.99 * 3, 0.1 + 0.2, 1299, 279.3, 0].map(formatPrice)).toEqual([
      "299,97",
      "0,30",
      "1.299",
      "279,30",
      "0",
    ]);
  });

  it("have no long fractions in the cart", async () => {
    signIn();
    saveCart();
    await open("/cart");

    expect(screen.getAllByText("99,99 AZN").length).toBeGreaterThan(1);
    expect(screen.getByText("109,99 AZN")).toBeTruthy();
    expect(document.body.textContent).not.toMatch(/\d[.,]\d{3,} AZN/);
  });
});

it("a home page without products says so in Azerbaijani and can retry", async () => {
  let calls = 0;
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => {
      calls++;
      return new Response("{}", { status: 500, headers: { "Content-Type": "application/json" } });
    }),
  );
  await open("/");

  expect(document.body.textContent).not.toMatch(/Loading|Error/);
  const before = calls;
  fireEvent.click(await screen.findByRole("button", { name: "Yenidən cəhd et" }));
  await waitFor(() => expect(calls).toBeGreaterThan(before));
});

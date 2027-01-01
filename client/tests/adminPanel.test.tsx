import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { ComponentType } from "react";
import { Toaster } from "react-hot-toast";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

const admin = { _id: "a1", name: "Admin", email: "admin@example.com", role: "admin", phone: "" };
const year = new Date().getFullYear();

const product = {
  _id: "p1",
  title: "Laptop",
  price: 1000,
  discountedPrice: null,
  description: "x",
  rating: 4,
  images: ["/l.png"],
  brand: "Acer",
  category: "Laptops",
};
const order = {
  _id: "64b0000000000000000abcde",
  user: { _id: "u1", name: "Aysel" },
  orderItems: [],
  totalPrice: 100,
  status: "processing",
  createdAt: "2026-03-05T10:00:00Z",
};
const user = { _id: "u1", name: "Aysel", email: "aysel@example.com", role: "user", createdAt: order.createdAt };

let answers: Record<string, Record<string, unknown>>; // by path
let failing: string[]; // paths that answer with an error
let requests: {
  path: string;
  method: string;
  params: URLSearchParams;
  body: unknown;
}[];

beforeEach(() => {
  localStorage.setItem("userInfo", JSON.stringify(admin));
  requests = [];
  failing = [];
  answers = {
    "/admin/stats": {
      revenue: 1500.5,
      orders: 12,
      users: 7,
      products: 27,
      soldOut: 2,
      discounted: 10,
      thisMonth: { revenue: 300, orders: 3, users: 1 },
      sales: [
        { year: 2023, month: 2, total: 700, orders: 5 },
        { year, month: 1, total: 800, orders: 7 },
      ],
    },
    "/admin/notifications": {
      notifications: [
        { _id: order._id, type: "order", name: "Aysel", createdAt: order.createdAt },
        { _id: "64b0000000000000000fffff", type: "order", createdAt: order.createdAt },
        { _id: "u1", type: "user", name: "Murad", email: "murad@example.com", createdAt: order.createdAt },
        { _id: "u2", type: "user", name: "Leyla", email: "leyla@example.com", createdAt: order.createdAt },
      ],
      total: 34,
      page: 1,
      pages: 4,
    },
    "/orders/search": {
      orders: [order],
      total: 1,
      page: 1,
      pages: 1,
      counts: { processing: 5, shipped: 4, delivered: 3, cancelled: 2 },
    },
    "/users/search": { users: [user, admin], total: 2, page: 1, pages: 1, counts: { user: 1, admin: 1 } },
    "/products/search": { products: [product], total: 1, page: 1, pages: 1 },
    "/products/category-counts": { Laptops: 20, SSD: 7 },
    "/products/brands": { Laptops: ["Acer"] },
  };
  vi.stubGlobal(
    "fetch",
    vi.fn(async (request) => {
      const url = new URL(request.url);
      const path = url.pathname.replace("/api", "");
      const isJson = request.headers.get("content-type")?.includes("json");
      requests.push({
        path,
        method: request.method,
        params: url.searchParams,
        body: isJson ? await request.json() : undefined,
      });
      return new Response(JSON.stringify(answers[path] ?? {}), {
        status: failing.includes(path) ? 500 : 200,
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
  return render(
    <Provider store={store}>
      <Toaster />
      <MemoryRouter>
        <Page />
      </MemoryRouter>
    </Provider>,
  );
};
const paths = () => requests.map(({ path }) => path);
const change = (element: Element, value: string) => fireEvent.change(element, { target: { value } });

describe("dashboard", () => {
  const openDashboard = () => open(() => import("@/pages/admin/Dashboard/Dashboard"), "Dashboard");
  const card = async (title: string) => (await screen.findByText(title)).parentElement!.textContent;

  it("shows the server's figures and nothing invented", async () => {
    await openDashboard();

    expect(await card("Ümumi Gəlir")).toMatch(/1.500,50 AZN.*Bu ay: 300 AZN/);
    expect(await card("Ümumi İstifadəçilər")).toMatch(/7.*Bu ay: 1/);
    expect(await card("Sifarişlərin Sayı")).toMatch(/12.*Bu ay: 3/);
    expect(await card("Məhsulların Sayı")).toMatch(/27.*Stokda olmayan: 2/);
    const text = document.body.textContent;
    expect(text).not.toMatch(/12\.5%|5\.2%|0\.4%/);
    expect(text).not.toContain("Trafik");
    expect(text).not.toContain("Mənfəət");
  });

  it("offers every year with sales and the current one", async () => {
    answers["/admin/stats"].sales = [{ year: 2023, month: 2, total: 700, orders: 5 }];
    await openDashboard();
    await screen.findByText("Aylıq Satış Performansı");
    const select = await screen.findByRole<HTMLSelectElement>("combobox");

    await waitFor(() => expect([...select.options].map(({ value }) => value)).toEqual([`${year}`, "2023"]));
    expect(select.value).toBe(`${year}`);
    expect(screen.queryByText("700 AZN")).toBeNull();

    change(select, "2023");
    expect(screen.getByText("700 AZN")).toBeTruthy();
  });

  describe("catalog and stock card", () => {
    const openCard = async () => {
      await openDashboard();
      const title = await screen.findByText("Kataloq və Stok İcmalı");
      const overview = within(title.closest("section")!);
      await overview.findAllByRole("listitem");
      return overview;
    };
    const legend = (overview: Awaited<ReturnType<typeof openCard>>) =>
      overview.getAllByRole("listitem").map((item) => item.textContent);

    it("shows four categories, and the rest together", async () => {
      answers["/products/category-counts"] = {
        SSD: 3, Mouses: 4, Laptops: 6, Headphones: 6, Monitors: 4, Keyboards: 4, "Graphics Cards": 3,
      };

      const overview = await openCard();

      expect(legend(overview)).toEqual([
        "Noutbuklar6",
        "Monitorlar4",
        "Klaviaturalar4",
        "Qrafik Kartlar3",
        "Digər aksesuarlar13",
      ]);
      expect(overview.getByText("30").parentElement!.textContent).toBe("30Məhsul");
    });

    it("draws no part for a category without products", async () => {
      const overview = await openCard();

      expect(legend(overview)).toContain("Monitorlar0");
      expect(document.querySelectorAll("[data-part]")).toHaveLength(2);
    });

    it("shows the share of the category under the pointer", async () => {
      const overview = await openCard();

      fireEvent.pointerEnter(overview.getByText("Noutbuklar").closest("li")!);
      expect(overview.getByText("74%").parentElement!.textContent).toBe("74%Noutbuklar");

      fireEvent.pointerLeave(overview.getByText("Noutbuklar", { selector: "li *" }).closest("li")!);
      expect(overview.queryByText("74%")).toBeNull();
      expect(overview.getByText("27")).toBeTruthy();
    });

    it("counts the stock and the discounts", async () => {
      const overview = await openCard();

      expect(overview.getByText("Stok Vəziyyəti: 92% (25/27)")).toBeTruthy();
      expect(overview.getByText("Endirimli: 10 məhsul")).toBeTruthy();
      expect(overview.getByText("Stokda olmayan: 2")).toBeTruthy();
    });

    it("never says 100% while a product is sold out", async () => {
      Object.assign(answers["/admin/stats"], { products: 300, soldOut: 1 });

      expect((await openCard()).getByText("Stok Vəziyyəti: 99% (299/300)")).toBeTruthy();
    });

    it("works for an empty shop", async () => {
      Object.assign(answers["/admin/stats"], { products: 0, soldOut: 0, discounted: 0 });
      answers["/products/category-counts"] = {};

      expect((await openCard()).getByText("Stok Vəziyyəti: 0% (0/0)")).toBeTruthy();
    });
  });

  it("never downloads the full lists", async () => {
    await openDashboard();
    await screen.findByText("Aysel");

    expect(paths()).not.toContain("/orders");
    expect(paths()).not.toContain("/users");
    expect(paths()).not.toContain("/products");
  });
});

describe("header", () => {
  const openHeader = () =>
    open(() => import("@/components/layouts/AdminLayout/Header/Header"), "Header");

  it("polls only the small notification list", async () => {
    await openHeader();
    await waitFor(() => expect(requests.length).toBeGreaterThan(0));

    expect(new Set(paths())).toEqual(new Set(["/admin/notifications"]));
  });

  it("shows the three latest notifications with their date", async () => {
    await openHeader();
    await waitFor(() => expect(requests.length).toBeGreaterThan(0));
    fireEvent.click(document.querySelector(".lucide-bell")!.closest("button")!);

    expect(await screen.findByText(/Aysel tərəfindən #0ABCDE/)).toBeTruthy();
    expect(screen.getByText(/Murad \(murad@example.com\) sistemə qoşuldu/)).toBeTruthy();
    expect(screen.queryByText(/Leyla/)).toBeNull();
    expect(screen.getAllByText(/^05\.03\.2026, \d\d:\d\d$/)).toHaveLength(3);
  });

  it("searches on the server once typing stops", async () => {
    await openHeader();
    const input = screen.getByRole("textbox");

    for (const text of ["a", "ay", "ays"]) change(input, text);

    expect(await screen.findByText("Laptop")).toBeTruthy();
    expect(screen.getByText("aysel@example.com")).toBeTruthy();
    expect(screen.getByText(/Sifariş #0ABCDE/)).toBeTruthy();
    const searches = requests.filter(({ path }) => path.endsWith("/search"));
    expect(searches.map(({ path }) => path).sort()).toEqual([
      "/orders/search",
      "/products/search",
      "/users/search",
    ]);
    expect(new Set(searches.map(({ params }) => params.get("search")))).toEqual(new Set(["ays"]));
  });

  it("says so when nothing matches", async () => {
    answers["/orders/search"].orders = [];
    answers["/users/search"].users = [];
    answers["/products/search"].products = [];
    await openHeader();

    change(screen.getByRole("textbox"), "zzz");

    expect(await screen.findByText("Uyğun nəticə tapılmadı")).toBeTruthy();
  });
});

it("the sidebar counts products without downloading them", async () => {
  const { Sidebar } = await import("@/components/layouts/AdminLayout/Sidebar/Sidebar");
  const Page = () => <Sidebar isOpen onClose={() => {}} />;
  await open(async () => ({ Page }), "Page");

  expect(await screen.findByText(/^27 /)).toBeTruthy();
  expect(paths()).toEqual(["/products/category-counts"]);
});

describe("notifications page", () => {
  it("shows one page with real dates", async () => {
    await open(() => import("@/pages/admin/Notifications/Notifications"), "NotificationsPage");

    expect(await screen.findByText("Cəmi 34 bildiriş")).toBeTruthy();
    expect(screen.getAllByText(/^05\.03\.2026, \d\d:\d\d$/)).toHaveLength(4);
    expect(document.body.textContent).not.toContain("Bu gün");
    expect(screen.getByText(/Silinmiş hesab tərəfindən #0FFFFF/)).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Növbəti" }));
    await waitFor(() => expect(requests.at(-1)!.params.get("page")).toBe("2"));
  });
});

describe("orders page", () => {
  const openOrders = async () => {
    await open(() => import("@/pages/admin/Orders/Orders"), "OrdersPage");
    await screen.findByText("Aysel");
  };

  it("shows orders of all dates at first", async () => {
    await openOrders();

    expect(requests[0].params.has("days")).toBe(false);
    const days = screen.getAllByRole<HTMLSelectElement>("combobox")[1];
    expect(days.selectedOptions[0].textContent).toBe("Bütün tarixlər");

    change(days, "7");
    await waitFor(() => expect(requests.at(-1)!.params.get("days")).toBe("7"));
    change(days, "");
    await waitFor(() => expect(days.value).toBe(""));
  });

  it("has one card for each status", async () => {
    await openOrders();

    const cards = screen
      .getAllByRole("heading", { level: 3 })
      .map((heading) => heading.parentElement!.textContent);
    expect(cards).toEqual(["Hazırlanır5", "Yoldadır4", "Çatdırıldı3", "Ləğv edilib2"]);
  });
});

describe("users page", () => {
  const openUsers = async () => {
    await open(() => import("@/pages/admin/Users/Users"), "UsersPage");
    return within((await screen.findByText("Aysel")).closest("tr")!);
  };

  it("sends the role it asks for", async () => {
    const row = await openUsers();

    fireEvent.click(row.getByRole("button", { name: "Admin et" }));
    fireEvent.click(await screen.findByRole("button", { name: "Bəli" }));

    await waitFor(() => expect(requests.some(({ method }) => method === "PUT")).toBe(true));
    const sent = requests.find(({ method }) => method === "PUT");
    expect(sent).toMatchObject({ path: "/users/u1", body: { role: "admin" } });
  });

  it("offers no role change for your own account", async () => {
    await openUsers();

    const own = within(screen.getByText("admin@example.com").closest("tr")!);
    expect(own.queryByRole("button", { name: "Admin et" })).toBeNull();
    expect(own.queryByRole("button", { name: "Adi istifadəçi et" })).toBeNull();
  });
});

describe("product window", () => {
  const openWindow = async () => {
    await open(() => import("@/pages/admin/Products/Products"), "ProductsPage");
    await screen.findByText("Laptop");
    fireEvent.click(document.querySelector("tbody button")!);
  };

  it("offers the shop's categories instead of free text", async () => {
    await openWindow();

    const select = screen.getByLabelText<HTMLSelectElement>("Kateqoriya");
    expect(select.tagName).toBe("SELECT");
    expect(select.value).toBe("Laptops");
    expect([...select.options].map(({ value }) => value)).toEqual([
      "",
      "Laptops",
      "Monitors",
      "Graphics Cards",
      "Processors",
      "Keyboards",
      "SSD",
      "RAM",
      "Mouses",
      "Headphones",
    ]);
  });

  it("refuses a discount that is not below the price before sending", async () => {
    await openWindow();

    change(document.querySelector("[name=discountedPrice]")!, "1000");
    fireEvent.submit(document.querySelector("form")!);

    expect(await screen.findByText("Endirimli qiymət adi qiymətdən az olmalıdır")).toBeTruthy();
    expect(requests.some(({ method }) => method === "PUT")).toBe(false);
  });
});

describe("settings", () => {
  it("shows the email but does not let it be edited", async () => {
    await open(() => import("@/pages/admin/Settings/Settings"), "SettingsPage");

    expect(screen.getByDisplayValue<HTMLInputElement>("admin@example.com").disabled).toBe(true);
    expect(screen.getByLabelText<HTMLInputElement>("Tam Adınız").disabled).toBe(false);
  });

  it("refuses an empty name before sending anything", async () => {
    await open(() => import("@/pages/admin/Settings/Settings"), "SettingsPage");

    change(screen.getByLabelText("Tam Adınız"), "  ");
    fireEvent.click(screen.getByText("Dəyişiklikləri Saxla"));

    expect(await screen.findByText("Adınızı daxil edin")).toBeTruthy();
    expect(requests).toEqual([]);
  });

  it("does not send the same picture twice", async () => {
    URL.createObjectURL = () => "blob:me";
    answers["/auth/profile"] = { ...admin, avatar: "/new.png" };
    const append = vi.spyOn(FormData.prototype, "append");
    const fields = () => append.mock.calls.map(([name]) => name);
    const saves = () => requests.filter(({ path }) => path === "/auth/profile").length;
    await open(() => import("@/pages/admin/Settings/Settings"), "SettingsPage");
    const save = () => fireEvent.click(screen.getByText("Dəyişiklikləri Saxla"));
    fireEvent.change(document.querySelector("input[type=file]")!, {
      target: { files: [new File(["x"], "me.png", { type: "image/png" })] },
    });

    save();
    await waitFor(() => expect(screen.getByAltText("Profil şəkli").getAttribute("src")).toBe("/new.png"));
    expect(fields()).toEqual(["name", "phone", "avatar"]);
    append.mockClear();
    save();

    await waitFor(() => expect(saves()).toBe(2));
    expect(fields()).toEqual(["name", "phone"]);
    append.mockRestore();
  });

  describe("removing the picture", () => {
    const PATH = "/auth/profile/avatar";
    const removeButton = () => screen.queryByRole("button", { name: "Şəkli sil" });
    const picture = () => screen.queryByAltText("Profil şəkli");
    const savedUser = () => JSON.parse(localStorage.getItem("userInfo")!);

    // The settings below the panel's header, which shows the picture too.
    const openSettings = async (avatar: string) => {
      const { store } = await import("@/redux/store");
      const { setCredentials } = await import("@/redux/slices/authSlice");
      store.dispatch(setCredentials({ user: { ...admin, role: "admin", avatar } }));
      answers[PATH] = { _id: admin._id, avatar: "" };
      const { Header } = await import("@/components/layouts/AdminLayout/Header/Header");
      const { SettingsPage } = await import("@/pages/admin/Settings/Settings");
      await open(async () => ({ Page: () => <><Header /><SettingsPage /></> }), "Page");
    };
    const removals = () =>
      requests.filter(({ path }) => path === PATH).map(({ method }) => method);
    const headerPicture = () => screen.getByRole("button", { name: "Ayarlar" });

    it("is offered only when there is one, else the first letter shows", async () => {
      await openSettings("");

      expect(removeButton()).toBeNull();
      expect(picture()).toBeNull();
      const input = screen.getByLabelText("Profil şəklini dəyiş");
      expect(input.closest(".group")!.textContent).toMatch(/^A/);
    });

    it("brings back the first letter here and in the header, and keeps other edits", async () => {
      await openSettings("/old.png");
      expect(headerPicture().textContent).toBe("");
      change(screen.getByLabelText("Telefon"), "+994501112233");

      fireEvent.click(removeButton()!);
      expect(await screen.findByText("Profil şəkli silinsin?")).toBeTruthy();
      fireEvent.click(screen.getByText("Bəli, sil"));

      await waitFor(() => expect(picture()).toBeNull());
      expect(removals()).toEqual(["DELETE"]);
      expect(paths()).not.toContain("/auth/profile"); // the form was not saved
      expect(removeButton()).toBeNull();
      expect(headerPicture().textContent).toBe("A");
      expect(savedUser().avatar).toBe("");
      expect(screen.getByDisplayValue("+994501112233")).toBeTruthy();
    });

    it("also drops a chosen picture that is not saved yet", async () => {
      URL.createObjectURL = () => "blob:me";
      await openSettings("/old.png");
      fireEvent.change(screen.getByLabelText("Profil şəklini dəyiş"), {
        target: { files: [new File(["x"], "me.png", { type: "image/png" })] },
      });
      expect(picture()!.getAttribute("src")).toBe("blob:me");

      fireEvent.click(removeButton()!);
      fireEvent.click(await screen.findByText("Bəli, sil"));

      await waitFor(() => expect(picture()).toBeNull());
    });

    it("does nothing when the question is refused", async () => {
      await openSettings("/old.png");

      fireEvent.click(removeButton()!);
      fireEvent.click(await screen.findByText("Xeyr"));

      await waitFor(() => expect(document.querySelector(".swal2-container")).toBeNull());
      expect(removals()).toEqual([]);
      expect(picture()!.getAttribute("src")).toBe("/old.png");
    });

    it("keeps the picture and says why when it fails", async () => {
      await openSettings("/old.png");
      answers[PATH] = { message: "Server xətası" };
      failing = [PATH];

      fireEvent.click(removeButton()!);
      fireEvent.click(await screen.findByText("Bəli, sil"));

      expect(await screen.findByText("Server xətası")).toBeTruthy();
      expect(picture()!.getAttribute("src")).toBe("/old.png");
      expect(savedUser().avatar).toBe("/old.png");
      expect(removeButton()).toHaveProperty("disabled", false);
    });
  });
});

describe("controls that did nothing", () => {
  it("the help center has no message form", async () => {
    await open(() => import("@/pages/admin/HelpCenter/HelpCenter"), "HelpCenterPage");

    expect(document.querySelector("form")).toBeNull();
    expect(document.body.textContent).not.toMatch(/mesaj|24 saat/i);
  });

  it("the profile has no notification switches", async () => {
    const { default: API } = await import("@/api/axios");
    API.defaults.adapter = async (config) => ({ data: [], status: 200, statusText: "OK", headers: {}, config });
    const { store } = await import("@/redux/store");
    const { ProfilePage } = await import("@/pages/public/Profile/ProfilePage");
    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={["/?tab=settings"]}>
          <ProfilePage />
        </MemoryRouter>
      </Provider>,
    );

    expect(await screen.findByText("Şifrəni Yenilə")).toBeTruthy();
    expect(screen.queryByText("Bildiriş Tənzimləmələri")).toBeNull();
    expect(document.querySelector("input[type=checkbox]")).toBeNull();
  });
});

describe("products page", () => {
  const openProducts = async () => {
    await open(() => import("@/pages/admin/Products/Products"), "ProductsPage");
    return within((await screen.findByText("Laptop")).closest("tr")!);
  };

  it("shows an icon in place of a picture that is missing", async () => {
    const row = await openProducts();

    fireEvent.error(row.getByAltText("Laptop"));

    expect(row.queryByAltText("Laptop")).toBeNull();
    expect(document.querySelector("tbody .lucide-image")).toBeTruthy();
  });

  it("opens an empty form for a new product, also after editing one", async () => {
    const row = await openProducts();
    const name = () => document.querySelector<HTMLInputElement>("[name=title]")!.value;

    fireEvent.click(row.getByRole("button", { name: "Redaktə et" }));
    expect(name()).toBe("Laptop");
    fireEvent.click(screen.getByRole("button", { name: "Bağla" }));
    fireEvent.click(screen.getByRole("button", { name: "Yeni Məhsul" }));

    expect(name()).toBe("");
  });

  it("starts a new product without a rating", async () => {
    await openProducts();

    fireEvent.click(screen.getByRole("button", { name: "Yeni Məhsul" }));

    expect(screen.getByLabelText<HTMLInputElement>("Reytinq (0-5)").value).toBe("0");
  });
});

it("the settings show the saved name and picture", async () => {
  const saved = { ...admin, name: "Yeni ad", avatar: "/new.png" };
  answers["/auth/profile"] = saved;
  await open(() => import("@/pages/admin/Settings/Settings"), "SettingsPage");
  const name = () => document.querySelector<HTMLInputElement>("[name=name]")!;
  expect(name().value).toBe("Admin");

  change(name(), " Yeni ad ");
  fireEvent.click(screen.getByRole("button"));

  await waitFor(() => expect(name().value).toBe("Yeni ad"));
  expect(screen.getByAltText("Profil şəkli").getAttribute("src")).toBe("/new.png");
});

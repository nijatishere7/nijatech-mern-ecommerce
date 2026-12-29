import { fireEvent, render, screen, within } from "@testing-library/react";
import type { InternalAxiosRequestConfig } from "axios";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes, useLocation } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

const user = { _id: "u1", name: "Aysel", email: "a@example.com", role: "user" };
const order = {
  _id: "order-abc123",
  orderItems: [
    { _id: "i1", product: "p1", name: "Laptop", image: "/l.png", price: 1500, qty: 2 },
    { _id: "i2", product: "p2", name: "Mouse", image: "/m.png", price: 50, qty: 1 },
  ],
  totalPrice: 3050,
  status: "delivered",
  recipientName: "Murad Aliyev",
  address: "Bakı, Nizami küç. 5",
  phone: "+994501112233",
  createdAt: "2026-12-01T10:00:00.000Z",
};

let orders: object[] | null; // null: the server is down

beforeEach(async () => {
  orders = [order];
  localStorage.setItem("userInfo", JSON.stringify(user));
  const { default: API } = await import("@/api/axios");
  API.defaults.adapter = async (config: InternalAxiosRequestConfig) => {
    if (orders) return { data: orders, status: 200, statusText: "OK", headers: {}, config };
    throw new Error("Network Error");
  };
});

const Address = () => {
  const { pathname, search } = useLocation();
  return <output>{pathname + search}</output>;
};
const address = () => document.querySelector("output")!.textContent;

const openProfile = async (search = "") => {
  const { store } = await import("@/redux/store");
  const { ProfilePage } = await import("@/pages/public/Profile/ProfilePage");
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[`/profile${search}`]}>
        <Address />
        <ProfilePage />
      </MemoryRouter>
    </Provider>,
  );
};
const tab = (name: string) => screen.getByRole("button", { name });
const currentTab = () => document.querySelector('[aria-current="page"]')!.textContent;

describe("the profile tabs", () => {
  it("are kept in the address", async () => {
    await openProfile();
    expect(currentTab()).toBe("Profil Məlumatları");

    fireEvent.click(tab("Tənzimləmələr"));

    expect(currentTab()).toBe("Tənzimləmələr");
    expect(address()).toBe("/profile?tab=settings");
  });

  it.each([
    ["?tab=orders", "Sifarişlərim"],
    ["?tab=nonsense", "Profil Məlumatları"],
  ])("open from the address %s", async (search, name) => {
    await openProfile(search);

    expect(currentTab()).toBe(name);
  });

  it("open on the orders after a purchase", async () => {
    vi.doMock("canvas-confetti", () => ({ default: () => {} }));
    const { store } = await import("@/redux/store");
    const { OrderSuccessPage } = await import("@/pages/public/OrderSuccess");
    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={[{ pathname: "/order-success", state: { orderId: "o1" } }]}>
          <Address />
          <Routes>
            <Route path="/order-success" element={<OrderSuccessPage />} />
            <Route path="*" element={null} />
          </Routes>
        </MemoryRouter>
      </Provider>,
    );

    fireEvent.click(screen.getByText("Sifarişlərim"));

    expect(address()).toBe("/profile?tab=orders");
  });
});

it("the profile shows the name and the ways out in every tab", async () => {
  const { store } = await import("@/redux/store");
  const { setUser } = await import("@/redux/slices/authSlice");
  store.dispatch(setUser({ ...user, role: "admin" }));
  await openProfile("?tab=settings");

  expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Aysel");
  const nav = within(screen.getByRole("navigation", { name: "Profil" }));
  expect(nav.getByRole("link", { name: "Admin panel" }).getAttribute("href")).toBe("/admin");
  expect(nav.getByRole("button", { name: "Çıxış" })).toBeTruthy();
});

describe("the order history", () => {
  const card = (name: string) => screen.getByText(name).parentElement!.textContent;

  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("says that loading failed, not that there are no orders, and can retry", async () => {
    orders = null;
    await openProfile("?tab=orders");
    const alert = within(await screen.findByRole("alert"));
    expect(screen.queryByText(/heç bir sifarişiniz yoxdur/)).toBeNull();
    expect(card("Ümumi Məbləğ")).toBe("—Ümumi Məbləğ");

    orders = [order];
    fireEvent.click(alert.getByRole("button", { name: "Yenidən cəhd et" }));

    expect(await screen.findByText("Laptop, Mouse")).toBeTruthy();
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("doesn't count failed orders as zero in the profile", async () => {
    orders = null;
    await openProfile();

    await vi.waitFor(() => expect(console.error).toHaveBeenCalled());
    expect(card("Ümumi sifariş")).toBe("—Ümumi sifariş");
    expect(card("Ümumi Məbləğ")).toBe("—Ümumi Məbləğ");
  });

  it("opens the details of an order", async () => {
    await openProfile("?tab=orders");
    const button = await screen.findByRole("button", { name: "Təfərrüatlar" });
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByText("2 x 1.500 AZN")).toBeNull();

    fireEvent.click(button);

    expect(button.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByText("2 x 1.500 AZN")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Laptop" }).getAttribute("href")).toBe("/product/p1");
    for (const text of [order.recipientName, order.address, order.phone]) {
      expect(screen.getByText(text)).toBeTruthy();
    }
  });
});

it("the product page repeats the price and the button in a bar for phones", async () => {
  const product = {
    _id: "p1", title: "Laptop", price: 1500, discountedPrice: 1200, description: "Fast",
    rating: 4, images: ["/l.png"], brand: "Acer", category: "Laptops", stock: 5,
  };
  vi.stubGlobal("fetch", vi.fn(async () => Response.json(product)));
  const { store } = await import("@/redux/store");
  const { ProductDetails } = await import("@/pages/public/Product");
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={["/product/p1"]}>
        <Routes>
          <Route path="/product/:id" element={<ProductDetails />} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  );

  const bar = within(await screen.findByRole("region", { name: "Səbətə əlavə etmək" }));
  expect(bar.getByText("1.200 AZN")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Sayı artır" }));
  fireEvent.click(bar.getByRole("button", { name: "Səbətə əlavə et" }));

  expect(store.getState().cart.items).toEqual([expect.objectContaining({ _id: "p1", quantity: 2 })]);
});

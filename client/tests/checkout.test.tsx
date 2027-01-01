import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { InternalAxiosRequestConfig } from "axios";
import type { ComponentType, ReactNode } from "react";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes, useLocation } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { AdminOrder } from "@/types";

const user = { _id: "u1", name: "Aysel", role: "user", phone: "+994501112233" };
const product = {
  _id: "p1",
  title: "Test Laptop",
  price: 2899,
  discountedPrice: 2799,
  description: "A laptop",
  rating: 4,
  images: ["/l.png"],
  brand: "Acer",
  category: "Laptops",
};
const cartItem = { _id: "p1", title: "Test Laptop", price: 100, image: "/l.png", quantity: 2 };

const HOME = "Bakı, Nizami küç. 5";

const signIn = () => {
  localStorage.setItem("userInfo", JSON.stringify(user));
};
const fillCart = (key: string) => localStorage.setItem(key, JSON.stringify([cartItem]));

const Address = () => <p data-testid="address">{useLocation().pathname}</p>;
const address = () => screen.getByTestId("address").textContent;

const renderAt = async (path: string, routes: ReactNode) => {
  const { store } = await import("@/redux/store");
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[path]}>
        <Address />
        <Routes>
          {routes}
          <Route path="*" element={null} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  );
  return store;
};

const logIn = () => {
  for (const [label, value] of [["Email", "a@example.com"], ["Şifrə", "secret"]]) {
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  }
  fireEvent.submit(document.querySelector("form")!);
};

type Answer = [status: number, body: unknown];

// Replaces only the network.
const stubApi = async (respond: () => Answer | Promise<Answer>) => {
  const { default: API } = await import("@/api/axios");
  const { AxiosError } = await import("axios");
  const sent: Record<string, unknown>[] = [];
  API.defaults.adapter = async (config: InternalAxiosRequestConfig) => {
    sent.push(JSON.parse(config.data));
    const [status, data] = await respond();
    const response = { data, status, statusText: "", headers: {}, config };
    if (status < 400) return response;
    throw new AxiosError("Request failed", "ERR", config, null, response);
  };
  return sent;
};

const openCheckout = async () => {
  const { CheckoutPage } = await import("@/pages/public/Checkout");
  return renderAt("/checkout", <Route path="/checkout" element={<CheckoutPage />} />);
};

describe("adding to the cart", () => {
  it("moves a wishlist product at its discounted price, with its picture", async () => {
    localStorage.setItem("wishlist", JSON.stringify([product]));
    const { WishlistPage } = await import("@/pages/public/Wishlist");
    const store = await renderAt("/", <Route path="/" element={<WishlistPage />} />);

    fireEvent.click(screen.getByText("Səbətə at"));

    expect(store.getState().cart.items).toEqual([
      expect.objectContaining({ _id: "p1", price: 2799, image: "/l.png", quantity: 1 }),
    ]);
  });

  it("adds the quantity chosen on the product page", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(
        async () =>
          new Response(JSON.stringify(product), {
            headers: { "Content-Type": "application/json" },
          }),
      ),
    );
    const { ProductDetails } = await import("@/pages/public/Product");
    const store = await renderAt(
      "/product/p1",
      <Route path="/product/:id" element={<ProductDetails />} />,
    );

    const [addButton] = await screen.findAllByRole("button", { name: "Səbətə əlavə et" });
    const plus = document.querySelector(".lucide-plus")!.closest("button")!;
    fireEvent.click(plus);
    fireEvent.click(plus);
    fireEvent.click(addButton);

    expect(store.getState().cart.items[0].quantity).toBe(3);
  });
});

describe("the amount to pay is named in Azerbaijani", () => {
  const TOTAL = /^Ümumi məbləğ:\s*210 AZN$/;

  it("in the cart", async () => {
    fillCart("cart_guest");
    const { CartPage } = await import("@/pages/public/Cart");
    await renderAt("/cart", <Route path="/cart" element={<CartPage />} />);

    expect(screen.getByText("Cəmi:").parentElement!.textContent).toBe("Cəmi:200 AZN");
    expect(screen.getByText("Ümumi:").parentElement!.textContent).toBe("Ümumi:210 AZN");
    expect(document.body.textContent).not.toContain("Toplam");
  });

  it("in the checkout and its question", async () => {
    signIn();
    fillCart("cart_u1");
    await openCheckout();
    expect(screen.getByText("Ümumi məbləğ:").parentElement!.textContent).toMatch(TOTAL);

    fireEvent.change(screen.getByLabelText("Tam ünvan"), { target: { value: HOME } });
    fireEvent.submit(document.querySelector("#checkout-form")!);

    expect((await screen.findByRole("dialog")).textContent).toContain("Ümumi məbləğ: 210 AZN");
    expect(document.body.textContent).not.toContain("Toplam");

    // Or the next test would find this question.
    fireEvent.click(screen.getByText("Geri"));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });
});

describe("who can open the checkout", () => {
  it("a guest logs in first, then comes back with the same cart", async () => {
    fillCart("cart_guest");
    await stubApi(() => [200, user]);
    const { CheckoutPage } = await import("@/pages/public/Checkout");
    const { AuthPage } = await import("@/pages/public/Auth");
    await renderAt(
      "/checkout",
      <>
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/auth" element={<AuthPage />} />
      </>,
    );
    expect(address()).toBe("/auth");

    logIn();

    await waitFor(() => expect(address()).toBe("/checkout"));
    expect(screen.getByText("Test Laptop")).toBeTruthy();
  });

  it("the cart page sends a guest to login and back to the checkout", async () => {
    fillCart("cart_guest");
    vi.stubGlobal(
      "fetch",
      vi.fn(
        async () =>
          new Response("[]", { headers: { "Content-Type": "application/json" } }),
      ),
    );
    await stubApi(() => [200, user]);
    const { CartPage } = await import("@/pages/public/Cart");
    const { AuthPage } = await import("@/pages/public/Auth");
    await renderAt(
      "/cart",
      <>
        <Route path="/cart" element={<CartPage />} />
        <Route path="/auth" element={<AuthPage />} />
      </>,
    );

    const checkout = await screen.findByText<HTMLButtonElement>("Sifarişi Tamamla");
    await waitFor(() => expect(checkout.disabled).toBe(false));
    fireEvent.click(checkout);
    logIn();

    await waitFor(() => expect(address()).toBe("/checkout"));
  });

  it("an empty cart goes back to the cart page", async () => {
    signIn();
    await openCheckout();

    expect(address()).toBe("/cart");
  });
});

describe("payment options", () => {
  it("shows online card as coming soon and selects payment on delivery", async () => {
    signIn();
    fillCart("cart_u1");
    await openCheckout();

    const card = screen.getByRole<HTMLInputElement>("radio", { name: /Onlayn Kart ilə/ });
    const onDelivery = screen.getByRole<HTMLInputElement>("radio", { name: /Qapıda Ödəniş/ });
    expect(card.disabled).toBe(true);
    expect(card.checked).toBe(false);
    expect(onDelivery.checked).toBe(true);
    expect(screen.getByText("Tezliklə")).toBeTruthy();
    expect(screen.getByText(/Onlayn kart ödənişi hələ aktiv deyil/)).toBeTruthy();
  });
});

describe("placing an order", () => {
  beforeEach(() => {
    signIn();
    fillCart("cart_u1");
  });

  const submitButton = () =>
    document.querySelector<HTMLButtonElement>('button[form="checkout-form"]')!;
  const typeAddress = (value: string) =>
    fireEvent.change(document.querySelector("textarea")!, { target: { value } });
  const confirm = async () => {
    fireEvent.submit(document.querySelector("#checkout-form")!);
    fireEvent.click(await screen.findByText("Bəli, sifariş et"));
  };

  it("sends the recipient, blocks a second click and opens the success page", async () => {
    let finish = () => {};
    const sent = await stubApi(
      () => new Promise((resolve) => (finish = () => resolve([201, { _id: "o1" }]))),
    );
    const store = await openCheckout();
    typeAddress(HOME);
    expect(submitButton().disabled).toBe(false);

    await confirm();
    await waitFor(() => expect(sent).toHaveLength(1));
    expect(submitButton().disabled).toBe(true);
    expect(sent[0]).toMatchObject({
      recipientName: "Aysel",
      shippingAddress: HOME,
      totalPrice: 210,
    });

    finish();
    await waitFor(() => expect(address()).toBe("/order-success"));
    expect(store.getState().cart.items).toEqual([]);
  });

  it("reuses the key when the same order is retried, not when it was changed", async () => {
    const sent = await stubApi(() => [500, { message: "Server xətası" }]);
    await openCheckout();
    const attempt = async (count: number) => {
      await confirm();
      await waitFor(() => expect(sent).toHaveLength(count));
      await waitFor(() => expect(submitButton().disabled).toBe(false));
    };

    typeAddress(HOME);
    await attempt(1);
    await attempt(2);
    typeAddress("Gəncə, Atatürk pr. 12");
    await attempt(3);

    const [first, second, third] = sent.map((body) => body.checkoutKey);
    expect(first).toMatch(/^[0-9a-f-]{36}$/);
    expect(second).toBe(first);
    expect(third).not.toBe(first);
  });
});

describe("delivery page", () => {
  it("states the real shipping rule and payment options", async () => {
    const { DeliveryPayment } = await import("@/pages/public/DeliveryPayment");
    await renderAt("/", <Route path="/" element={<DeliveryPayment />} />);

    const text = document.body.textContent;
    expect(text).toMatch(/500 AZN-dən yuxarı/);
    expect(text).toMatch(/çatdırılma 10 AZN/);
    expect(text).not.toMatch(/\b50 AZN|\b5 AZN/);
    expect(screen.getByText("Tezliklə")).toBeTruthy();
    expect(text).toMatch(/Onlayn kart ödənişi hələ aktiv deyil/);
    expect(text).not.toMatch(/3D Secure/);
  });
});

describe("delivery times and credit", () => {
  const openAll = async <Name extends string>(
    load: () => Promise<Record<Name, ComponentType>>,
    name: Name,
  ) => {
    vi.doMock("canvas-confetti", () => ({ default: () => {} }));
    const Page: ComponentType = (await load())[name];
    await renderAt("/", <Route path="/" element={<Page />} />);
    return document.body.textContent;
  };

  it.each<[string, () => Promise<Record<string, ComponentType>>, string]>([
    ["delivery page", () => import("@/pages/public/DeliveryPayment"), "DeliveryPayment"],
    ["FAQ", () => import("@/pages/public/Faq"), "FaqPage"],
    ["order success page", () => import("@/pages/public/OrderSuccess"), "OrderSuccessPage"],
  ])("%s gives the same delivery time", async (_page, load, name) => {
    const text = await openAll(load, name);

    expect(text).toContain("Bakıda 24 saat, regionlara 2–3 iş günü");
    expect(text).not.toMatch(/eyni gündə|1-3 iş günü|24-48 saat/);
  });

  it("the FAQ offers credit as coming soon only", async () => {
    const text = await openAll(() => import("@/pages/public/Faq"), "FaqPage");

    expect(text).toMatch(/[Kk]redit.*tezliklə.*nağd və ya kartla/i);
    expect(text).not.toMatch(/Birkart|Tamkart|rəsmiləşdirə bilərsiniz/);
  });
});

describe("admin order window", () => {
  it("shows who receives the order", async () => {
    const { OrderDetailsModal } = await import("@/pages/admin/Orders/OrderDetailsModal");
    const order = {
      _id: "o1",
      user: { name: "Aysel", email: "a@example.com" },
      recipientName: "Murad Aliyev",
      orderItems: [],
      totalPrice: 100,
      status: "processing",
      address: "Baku",
      createdAt: new Date().toISOString(),
    } as unknown as AdminOrder;
    await renderAt(
      "/",
      <Route path="/" element={<OrderDetailsModal isOpen onClose={() => {}} order={order} />} />,
    );

    expect(screen.getByText("Murad Aliyev")).toBeTruthy();
  });
});

it("the checkout fills in the shopper's name and phone, and lets them be cleared", async () => {
  signIn();
  fillCart("cart_u1");
  await openCheckout();
  const [name, phone] = ["checkout-name", "checkout-phone"].map(
    (id) => document.querySelector<HTMLInputElement>(`#${id}`)!,
  );

  expect([name.value, phone.value]).toEqual([user.name, user.phone]);

  for (const input of [name, phone]) fireEvent.change(input, { target: { value: "" } });
  expect([name.value, phone.value]).toEqual(["", ""]);
});

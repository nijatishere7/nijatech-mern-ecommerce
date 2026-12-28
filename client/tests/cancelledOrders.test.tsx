import { fireEvent, render, screen, within } from "@testing-library/react";
import type { InternalAxiosRequestConfig } from "axios";
import type { ComponentType } from "react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

const user = { _id: "u1", name: "Aysel", email: "a@example.com", role: "user" };

const order = (id: string, status: string, totalPrice: number) => ({
  _id: id,
  user: { _id: "u1", name: `Customer ${id}`, email: "a@example.com" },
  orderItems: [
    { _id: `${id}-1`, product: "p1", name: `Item ${id}`, image: "/l.png", price: totalPrice, qty: 1 },
  ],
  totalPrice,
  status,
  address: "Baku",
  phone: "+994500000000",
  isPaid: false,
  isDelivered: status === "delivered",
  createdAt: new Date().toISOString(),
});

const renderPage = async (Page: ComponentType, search = "") => {
  const { store } = await import("@/redux/store");
  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[`/${search}`]}>
        <Page />
      </MemoryRouter>
    </Provider>,
  );
};

describe("profile page", () => {
  let respond: (config: InternalAxiosRequestConfig) => unknown;

  beforeEach(async () => {
    localStorage.setItem("userInfo", JSON.stringify(user));
    const { default: API } = await import("@/api/axios");
    // Replaces only the network; interceptors and error handling stay real.
    API.defaults.adapter = async (config: InternalAxiosRequestConfig) => {
      const data = respond(config);
      if (data) return { data, status: 200, statusText: "OK", headers: {}, config };
      const { AxiosError } = await import("axios");
      throw new AxiosError("Request failed", "ERR_BAD_RESPONSE", config, null, {
        data: { message: "Server error" },
        status: 500,
        statusText: "",
        headers: {},
        config,
      });
    };
  });

  const openProfile = async (tab: string) => {
    const { ProfilePage } = await import("@/pages/public/Profile/ProfilePage");
    await renderPage(ProfilePage, `?tab=${tab}`);
  };

  it("keeps an order in the list as cancelled after the customer cancels it", async () => {
    respond = ({ method }) =>
      method === "delete" ? { message: "ok" } : [order("o1", "processing", 100)];
    await openProfile("orders");

    fireEvent.click(await screen.findByText("Sifarişi ləğv et"));
    fireEvent.click(await screen.findByText("Bəli, ləğv et"));

    expect(await screen.findByText("Ləğv edilib")).toBeTruthy();
    expect(screen.getByText("Item o1")).toBeTruthy();
    expect(screen.queryByText("Sifarişi ləğv et")).toBeNull();
  });

  it("shows the server's reason when a picture is refused", async () => {
    respond = ({ method }) => (method === "put" ? null : []);
    const { Toaster } = await import("react-hot-toast");
    render(<Toaster />);
    await openProfile("profile");

    fireEvent.change(document.querySelector("input[type=file]")!, {
      target: { files: [new File(["x"], "me.png", { type: "image/png" })] },
    });

    expect(await screen.findByText("Server error")).toBeTruthy();
  });

  it("leaves cancelled orders out of the total amount", async () => {
    respond = () => [order("o1", "processing", 100), order("o2", "cancelled", 900)];
    await openProfile("orders");
    await screen.findByText("Item o1");

    const total = screen.getByText("Ümumi Məbləğ").parentElement!;
    expect(within(total).getByRole("heading").textContent).toBe("100 AZN");
  });

  it.each(["orders", "profile"])("shows the same total in the tab %s", async (tab) => {
    respond = () => [
      order("o1", "processing", 100),
      order("o2", "delivered", 50),
      order("o3", "cancelled", 900),
    ];
    await openProfile(tab);

    expect(await screen.findByText("150 AZN")).toBeTruthy();
    expect(screen.getAllByText("Ümumi Məbləğ")).toHaveLength(1);
  });

  it("shows the total above the orders", async () => {
    respond = () => [order("o1", "processing", 100)];
    await openProfile("orders");

    const first = await screen.findByText("Item o1");
    expect(screen.getByText("Ümumi Məbləğ").compareDocumentPosition(first)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });

  it("shows the personal data as text, not as fields to fill in", async () => {
    respond = () => [];
    await openProfile("profile");

    expect(screen.queryAllByRole("textbox")).toEqual([]);
    const value = (label: string) => screen.getByText(label).nextElementSibling!.textContent;
    expect(value("Ad və Soyad")).toBe("Aysel");
    expect(value("Email")).toBe("a@example.com");
    expect(value("Telefon")).toBe("Qeyd edilməyib");
  });
});

describe("admin pages", () => {
  const orders = [order("aaaa1", "processing", 100), order("bbbb2", "cancelled", 900)];

  beforeEach(() => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (request: Request) => {
        let data: unknown = [];
        if (request.url.endsWith("/orders")) data = orders;
        if (request.url.includes("/orders/search")) data = { orders };
        return new Response(JSON.stringify(data), {
          headers: { "Content-Type": "application/json" },
        });
      }),
    );
  });

  it.each<[string, () => Promise<Record<string, ComponentType>>, string]>([
    ["orders page", () => import("@/pages/admin/Orders/Orders"), "OrdersPage"],
    [
      "dashboard",
      () => import("@/pages/admin/Dashboard/components/Transactions"),
      "Transactions",
    ],
  ])("%s labels a cancelled order and offers no second cancel", async (_n, load, name) => {
    await renderPage((await load())[name]);

    const cancelled = (await screen.findByText("Customer bbbb2")).closest("tr")!;
    const active = screen.getByText("Customer aaaa1").closest("tr")!;

    expect(within(cancelled).getByText("Ləğv edilib")).toBeTruthy();
    expect(within(cancelled).getAllByRole("button")).toHaveLength(1);
    expect(within(active).getAllByRole("button")).toHaveLength(2);
  });
});

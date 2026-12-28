import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { InternalAxiosRequestConfig } from "axios";
import type { ComponentType } from "react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

const LABELS: Record<string, string> = {
  processing: "Hazırlanır",
  shipped: "Yoldadır",
  delivered: "Çatdırıldı",
  cancelled: "Ləğv edilib",
};

const order = (status: string, extra?: object) => ({
  _id: `order-${status}`,
  user: { _id: "u1", name: `Customer ${status}`, email: "a@example.com" },
  orderItems: [{ product: "p1", name: `Item ${status}`, image: "/l.png", price: 100, qty: 1 }],
  totalPrice: 100,
  status,
  address: "Baku",
  phone: "+994500000000",
  createdAt: new Date().toISOString(),
  ...extra,
});

const all = () => Object.keys(LABELS).map((status) => order(status));

const renderPage = async (Page: ComponentType, state?: { activeTab: string }) => {
  const { store } = await import("@/redux/store");
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[{ pathname: "/", state }]}>
        <Page />
      </MemoryRouter>
    </Provider>,
  );
};

describe("profile", () => {
  const openProfile = async (activeTab: string) => {
    localStorage.setItem("userInfo", JSON.stringify({ _id: "u1", name: "Aysel" }));
    const { default: API } = await import("@/api/axios");
    API.defaults.adapter = async (config: InternalAxiosRequestConfig) => ({
      data: all(),
      status: 200,
      statusText: "OK",
      headers: {},
      config,
    });
    const { ProfilePage } = await import("@/pages/public/Profile/ProfilePage");
    await renderPage(ProfilePage, { activeTab });
  };

  it("labels every status and offers cancelling only for active orders", async () => {
    await openProfile("orders");

    for (const label of Object.values(LABELS)) {
      expect(await screen.findByText(label)).toBeTruthy();
    }
    expect(screen.getAllByText("Sifarişi ləğv et")).toHaveLength(2);
  });

  it("says that orders stay without personal details after account deletion", async () => {
    await openProfile("settings");

    const text = screen.getByText(/Hesabınızı sildikdə/).textContent;
    expect(text).toContain("şəxsi məlumatlar olmadan saxlanılır");
    expect(document.body.textContent).not.toContain("bütün sifariş tarixçəniz");
  });
});

describe("admin", () => {
  let orders: ReturnType<typeof order>[];
  let updates: [id: string, status: string][];

  beforeEach(() => {
    orders = all();
    updates = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (request: Request) => {
        const json = (data: unknown) =>
          new Response(JSON.stringify(data), {
            headers: { "Content-Type": "application/json" },
          });
        if (request.url.includes("/orders/search")) return json({ orders });
        if (request.method !== "PUT") return json(orders);

        const { status } = await request.json();
        const id = request.url.split("/").pop()!;
        updates.push([id, status]);
        orders = orders.map((o) => (o._id === id ? { ...o, status } : o));
        return json(orders.find((o) => o._id === id));
      }),
    );
  });

  type PageCase = [title: string, load: () => Promise<Record<string, ComponentType>>, name: string];
  const pages: PageCase[] = [
    ["orders page", () => import("@/pages/admin/Orders/Orders"), "OrdersPage"],
    ["dashboard", () => import("@/pages/admin/Dashboard/components/Transactions"), "Transactions"],
  ];
  const open = async ([, load, name]: PageCase) => renderPage((await load())[name]);
  const row = async (text: string) => (await screen.findByText(text)).closest("tr")!;
  const openOrder = async (status: string) => {
    fireEvent.click(within(await row(`Customer ${status}`)).getAllByRole("button")[0]);
    return screen.getByText("Sifariş Detalları").closest<HTMLElement>(".fixed")!;
  };

  it.each(pages)("%s labels every status, cancel only for active orders", async (...page) => {
    await open(page);

    for (const [status, label] of Object.entries(LABELS)) {
      const cells = within(await row(`Customer ${status}`));
      expect(cells.getByText(label)).toBeTruthy();
      expect(cells.getAllByRole("button")).toHaveLength(
        ["processing", "shipped"].includes(status) ? 2 : 1,
      );
    }
  });

  it.each(pages)("%s names the customer of a deleted account", async (...page) => {
    orders = [order("delivered", { user: null, address: undefined, phone: undefined })];
    await open(page);

    expect(await screen.findByText("Silinmiş hesab")).toBeTruthy();
  });

  it.each([
    ["processing", ["Hazırlanır", "Yoldadır", "Çatdırıldı", "Ləğv edilib"]],
    ["shipped", ["Yoldadır", "Çatdırıldı", "Ləğv edilib"]],
    ["old-status", ["old-status", "Yoldadır", "Çatdırıldı", "Ləğv edilib"]],
  ])("order window offers only the next steps for %s", async (status, labels) => {
    orders = [order(status)];
    await open(pages[0]);

    const options = within(await openOrder(status)).getAllByRole("option");

    expect(options.map((o) => o.textContent)).toEqual(labels);
  });

  it.each(["delivered", "cancelled"])("order window has no choice for %s", async (status) => {
    await open(pages[0]);

    const dialog = within(await openOrder(status));

    expect(dialog.queryByRole("combobox")).toBeNull();
    expect(dialog.getByText(LABELS[status])).toBeTruthy();
  });

  it("moves an order to shipped at once and shows the new status", async () => {
    await open(pages[0]);
    const dialog = within(await openOrder("processing"));

    fireEvent.change(dialog.getByRole("combobox"), { target: { value: "shipped" } });

    await waitFor(() => expect(dialog.getByRole<HTMLSelectElement>("combobox").value).toBe("shipped"));
    expect(updates).toEqual([["order-processing", "shipped"]]);
    expect(dialog.queryByText("Hazırlanır")).toBeNull();
  });

  it("asks before a final status and sends nothing if refused", async () => {
    await open(pages[0]);
    const dialog = within(await openOrder("shipped"));
    const choose = () =>
      fireEvent.change(dialog.getByRole("combobox"), { target: { value: "delivered" } });

    choose();
    fireEvent.click(await screen.findByText("Xeyr"));
    await waitFor(() => expect(screen.queryByText("Xeyr")).toBeNull());
    expect(updates).toEqual([]);

    choose();
    fireEvent.click(await screen.findByText("Bəli"));
    await waitFor(() => expect(updates).toEqual([["order-shipped", "delivered"]]));
    await waitFor(() => expect(dialog.queryByRole("combobox")).toBeNull());
  });
});

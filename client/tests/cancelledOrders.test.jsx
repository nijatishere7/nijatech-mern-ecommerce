import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

const TOKEN = "secret-login-token";
const user = { _id: "u1", name: "Aysel", email: "a@example.com", role: "user" };

const order = (id, status, totalPrice) => ({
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

const renderPage = async (Page, state) => {
  const { store } = await import("@/redux/store");
  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[{ pathname: "/", state }]}>
        <Page />
      </MemoryRouter>
    </Provider>,
  );
};

describe("profile page", () => {
  let respond;

  beforeEach(async () => {
    localStorage.setItem("userInfo", JSON.stringify({ ...user, token: TOKEN }));
    localStorage.setItem("token", TOKEN);
    const { default: API } = await import("@/api/axios");
    // Replaces only the network; interceptors and error handling stay real.
    API.defaults.adapter = async (config) => {
      const data = respond(config);
      if (data) return { data, status: 200, statusText: "OK", headers: {}, config };
      const { AxiosError } = await import("axios");
      throw new AxiosError("Request failed", "ERR_BAD_RESPONSE", config, null, {
        data: { message: "Server error" },
        status: 500,
        headers: {},
        config,
      });
    };
  });

  const openProfile = async (activeTab) => {
    const { ProfilePage } = await import("@/pages/public/Profile/ProfilePage");
    await renderPage(ProfilePage, { activeTab });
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

    fireEvent.change(document.querySelector("input[type=file]"), {
      target: { files: [new File(["x"], "me.png", { type: "image/png" })] },
    });

    expect(await screen.findByText("Server error")).toBeTruthy();
  });

  it("leaves cancelled orders out of the total amount", async () => {
    respond = () => [order("o1", "processing", 100), order("o2", "cancelled", 900)];
    await openProfile("orders");
    await screen.findByText("Item o1");

    const total = screen.getByText("Ümumi Məbləğ").parentElement;
    expect(within(total).getByRole("heading").textContent).toBe("100 AZN");
  });

  it("never prints the login token to the console", async () => {
    const printed = [];
    for (const level of ["log", "error"]) {
      vi.spyOn(console, level).mockImplementation((...args) => printed.push(args));
    }
    // Orders fail to load, then saving the profile succeeds.
    respond = ({ method }) => (method === "put" ? { ...user, token: TOKEN } : null);
    await openProfile("profile");
    await waitFor(() => expect(printed).not.toEqual([]));

    fireEvent.click(screen.getByText("Redaktə et"));
    fireEvent.click(await screen.findByText("Yadda saxla"));
    await waitFor(() => expect(screen.queryByText("Yadda saxla")).toBeNull());

    vi.restoreAllMocks();
    const { inspect } = await import("node:util");
    expect(inspect(printed, { depth: 8 })).not.toContain(TOKEN);
  });
});

describe("admin pages", () => {
  const orders = [order("aaaa1", "processing", 100), order("bbbb2", "cancelled", 900)];

  beforeEach(() => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (request) => {
        const data = request.url.endsWith("/orders") ? orders : [];
        return new Response(JSON.stringify(data), {
          headers: { "Content-Type": "application/json" },
        });
      }),
    );
  });

  it.each([
    ["orders page", () => import("@/pages/admin/Orders/Orders"), "OrdersPage"],
    [
      "dashboard",
      () => import("@/pages/admin/Dashboard/components/Transactions"),
      "Transactions",
    ],
  ])("%s labels a cancelled order and offers no second cancel", async (_n, load, name) => {
    await renderPage((await load())[name]);

    const cancelled = (await screen.findByText("Customer bbbb2")).closest("tr");
    const active = screen.getByText("Customer aaaa1").closest("tr");

    expect(within(cancelled).getByText("Ləğv edilib")).toBeTruthy();
    expect(within(cancelled).getAllByRole("button")).toHaveLength(1);
    expect(within(active).getAllByRole("button")).toHaveLength(2);
  });

  it("dashboard revenue and order count leave out cancelled orders", async () => {
    const { QuickStats } = await import("@/pages/admin/Dashboard/components/QuickStats");
    await renderPage(QuickStats);

    const card = async (title) => (await screen.findByText(title)).parentElement;
    expect(within(await card("Ümumi Gəlir")).getByRole("heading").textContent).toBe("100 ₼");
    expect(within(await card("Sifarişlərin Sayı")).getByRole("heading").textContent).toBe("1");
  });

  it("monthly sales leave out cancelled orders", async () => {
    const { SalesPerformance } = await import(
      "@/pages/admin/Dashboard/components/SalesPerformance"
    );
    await renderPage(SalesPerformance);

    expect(await screen.findByText("100 ₼")).toBeTruthy();
  });
});

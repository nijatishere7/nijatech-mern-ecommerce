import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { AxiosError, type InternalAxiosRequestConfig } from "axios";
import type { ComponentType } from "react";
import toast, { Toaster } from "react-hot-toast";
import { Provider } from "react-redux";
import { MemoryRouter, useLocation } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { RootState } from "@/redux/store";
import type { Product, User } from "@/types";

type Store = { getState: () => RootState };

const user: User = { _id: "u1", name: "Aysel", email: "a@example.com", role: "user" };
const laptop = { _id: "p1", title: "Laptop", price: 1000 } as Product;
const mouse = { _id: "p2", title: "Mouse", price: 50 } as Product;

const signIn = (account: object = user) =>
  localStorage.setItem("userInfo", JSON.stringify(account));

const load = async () => {
  vi.resetModules(); // same effect as a page reload
  const { store } = await import("@/redux/store");
  const auth = await import("@/redux/slices/authSlice");
  const wishlist = await import("@/redux/slices/wishlistSlice");
  const { userApi } = await import("@/redux/services/userApi");
  const { productApi } = await import("@/redux/services/productApi");
  const { default: API } = await import("@/api/axios");
  return { store, API, userApi, productApi, ...auth, ...wishlist };
};

const reply = (status: number, data: object = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });

const axiosReply = (status: number, data = {}) => async (config: InternalAxiosRequestConfig) => {
  const response = { status, statusText: "", data, config, headers: {} };
  if (status < 400) return response;
  throw new AxiosError("failed", "ERR", config, null, response);
};

// What the API says about the login cookie, which the page can't see.
const stubSession = (status: number) => {
  const fetch = vi.fn(async (request) => {
    const url = request.url ?? request;
    return reply(url.endsWith("/auth/profile") ? status : 401);
  });
  vi.stubGlobal("fetch", fetch);
  return fetch;
};

const Address = () => <p data-testid="address">{useLocation().pathname}</p>;

const isSignedIn = (store: Store) => store.getState().auth.isAuthenticated;

beforeEach(() => toast.remove());

describe("a session the API no longer accepts", () => {
  it("ends when a page request gets 401", async () => {
    signIn();
    stubSession(401);
    const { store, API } = await load();
    API.defaults.adapter = axiosReply(401);

    await expect(API.get("/orders/myorders")).rejects.toThrow();

    expect(isSignedIn(store)).toBe(false);
    expect(localStorage.getItem("userInfo")).toBeNull();
  });

  it("ends when a cached query gets 401", async () => {
    signIn();
    const { store, userApi } = await load();
    stubSession(401);

    await store.dispatch(userApi.endpoints.searchUsers.initiate());

    expect(isSignedIn(store)).toBe(false);
  });

  it("tells the shopper once, however many requests fail", async () => {
    signIn();
    stubSession(401);
    const { API } = await load();
    API.defaults.adapter = axiosReply(401);
    render(<Toaster />);

    await act(() => Promise.allSettled([API.get("/a"), API.get("/b"), API.get("/c")]));

    expect(await screen.findAllByText("Sessiyanız bitib. Yenidən daxil olun.")).toHaveLength(1);
  });

  it("shows only that message when the page reports the error too", async () => {
    signIn();
    stubSession(401);
    const { API } = await load();
    API.defaults.adapter = axiosReply(401, { message: "page error" });
    render(<Toaster />);

    await act(() => API.get("/a").catch((e) => toast.error(e.response.data.message)));

    expect(await screen.findByText("Sessiyanız bitib. Yenidən daxil olun.")).toBeTruthy();
    expect(screen.queryByText("page error")).toBeNull();
  });

  it("ends here too after signing out in another tab", async () => {
    signIn();
    stubSession(401);
    const { store, API } = await load();
    localStorage.removeItem("userInfo");
    API.defaults.adapter = axiosReply(401);

    await expect(API.get("/orders/myorders")).rejects.toThrow();

    expect(isSignedIn(store)).toBe(false);
  });

  it.each([400, 403, 500])("stays open on status %i", async (status) => {
    signIn();
    const { store, API } = await load();
    API.defaults.adapter = axiosReply(status);

    await expect(API.get("/x")).rejects.toThrow();

    expect(isSignedIn(store)).toBe(true);
  });

  // For example, a request that was under way while the password was changed.
  it.each([
    ["the login is still good", () => stubSession(200)],
    ["the API can't be asked", () => {}],
  ])("stays open after a 401 when %s", async (_case, prepare) => {
    signIn();
    prepare();
    const { store, API } = await load();
    API.defaults.adapter = axiosReply(401);

    await expect(API.get("/orders")).rejects.toThrow("failed");

    expect(isSignedIn(store)).toBe(true);
  });

  it("a wrong password at login shows no session message", async () => {
    const fetch = stubSession(401);
    const { API } = await load();
    API.defaults.adapter = axiosReply(401);
    render(<Toaster />);

    await act(() => API.post("/auth/login", {}).catch(() => {}));

    expect(screen.queryByText(/Sessiyanız bitib/)).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });
});

describe("requests", () => {
  // The browser sends the login cookie only to the site's own address.
  it("go to the site's own address and carry no token", async () => {
    signIn();
    const { store, API, userApi } = await load();
    const sent: [string, string | null][] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (request) => {
        sent.push([request.url, request.headers.get("authorization")]);
        return reply(200, []);
      }),
    );
    API.defaults.adapter = async (config) => {
      sent.push([API.getUri(config), (config.headers.get("Authorization") as string) ?? null]);
      return axiosReply(200)(config);
    };

    await store.dispatch(userApi.endpoints.searchUsers.initiate());
    await API.get("/orders/myorders");

    expect(sent).toEqual([
      [`${location.origin}/api/users/search`, null],
      [`${location.origin}/api/orders/myorders`, null],
    ]);
  });
});

describe("logout", () => {
  it("forgets everything loaded for the previous user", async () => {
    signIn({ ...user, role: "admin" });
    const { store, userApi, logout } = await load();
    vi.stubGlobal("fetch", vi.fn(async () => reply(200, [{ _id: "u9", email: "secret@example.com" }])));
    await store.dispatch(userApi.endpoints.searchUsers.initiate());
    expect(JSON.stringify(store.getState())).toContain("secret@example.com");

    store.dispatch(logout());

    expect(JSON.stringify(store.getState())).not.toContain("secret@example.com");
  });

  it("is not undone by a slow answer that arrives afterwards", async () => {
    signIn();
    const { store, logout, setUser } = await load();
    store.dispatch(logout());

    store.dispatch(setUser({ ...user, avatar: "/new.png" }));

    expect(isSignedIn(store)).toBe(false);
    expect(localStorage.getItem("userInfo")).toBeNull();
  });
});

describe("the ways out", () => {
  const openPage = async <Name extends string>(
    importPage: () => Promise<Record<Name, ComponentType>>,
    name: Name,
  ) => {
    const { store } = await load();
    const Page: ComponentType = (await importPage())[name];
    render(
      <Provider store={store}>
        <Toaster />
        <MemoryRouter initialEntries={["/admin"]}>
          <Address />
          <Page />
        </MemoryRouter>
      </Provider>,
    );
    return store;
  };

  const signOut = async () => {
    const store = await openPage(() => import("@/pages/public/Profile"), "ProfilePage");
    fireEvent.click(screen.getByRole("button", { name: "Çıxış" }));
    return store;
  };

  const stubLogout = (status: number) => {
    const calls: string[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (request, options) => {
        const url = request.url ?? request;
        if (!url.endsWith("/auth/logout")) return reply(200, []);
        calls.push(options.method);
        return reply(status);
      }),
    );
    return calls;
  };

  it("signing out ends the session on the server too", async () => {
    signIn();
    const calls = stubLogout(200);

    const store = await signOut();

    await waitFor(() => expect(isSignedIn(store)).toBe(false));
    expect(calls).toEqual(["POST"]);
  });

  it("signing out keeps the login and says so when that fails", async () => {
    signIn();
    stubLogout(500);

    const store = await signOut();

    expect(await screen.findByText("Çıxış alınmadı. Yenidən cəhd edin.")).toBeTruthy();
    expect(isSignedIn(store)).toBe(true);
  });

  it("leaving the admin panel opens the profile and keeps the login", async () => {
    signIn({ ...user, role: "admin" });
    const calls = stubLogout(200);
    const store = await openPage(
      () => import("@/components/layouts/AdminLayout/Header/Header"),
      "Header",
    );
    expect(screen.queryByRole("button", { name: "Çıxış" })).toBeNull();

    fireEvent.click(screen.getByRole("link", { name: "Admin paneldən çıx" }));

    expect(screen.getByTestId("address").textContent).toBe("/profile");
    expect(calls).toEqual([]);
    expect(isSignedIn(store)).toBe(true);
    expect(localStorage.getItem("userInfo")).not.toBeNull();
  });
});

describe("a login from before the cookie", () => {
  it("is removed, so no token stays where scripts can read it", async () => {
    signIn({ ...user, token: "old-token" });
    localStorage.setItem("token", "old-token");
    localStorage.setItem("cart_u1", JSON.stringify([{ ...laptop, quantity: 1 }]));

    const { store, setCredentials } = await load();

    expect(isSignedIn(store)).toBe(false);
    expect(JSON.stringify({ ...localStorage })).not.toContain("old-token");
    store.dispatch(setCredentials({ user }));
    const { loadUserCart } = await import("@/redux/slices/cartSlice");
    store.dispatch(loadUserCart());
    expect(store.getState().cart.items).toHaveLength(1);
  });
});

describe("wishlist", () => {
  const ids = (store: Store) => store.getState().wishlist.items.map((item) => item._id);
  const other = { ...user, _id: "u2" };

  it("is separate for each account", async () => {
    const { store, setCredentials, logout, toggleWishlist } = await load();
    store.dispatch(setCredentials({ user }));
    store.dispatch(toggleWishlist(laptop));

    store.dispatch(logout());
    expect(ids(store)).toEqual([]);
    store.dispatch(setCredentials({ user: other }));
    expect(ids(store)).toEqual([]);

    store.dispatch(logout());
    store.dispatch(setCredentials({ user }));
    expect(ids(store)).toEqual(["p1"]);
    expect(ids((await load()).store)).toEqual(["p1"]);
  });

  it("takes over what was saved as a guest, without duplicates", async () => {
    localStorage.setItem("wishlist_u1", JSON.stringify([laptop]));
    localStorage.setItem("wishlist", JSON.stringify([laptop, mouse]));
    const { store, setCredentials } = await load();
    expect(ids(store)).toEqual(["p1", "p2"]);

    store.dispatch(setCredentials({ user }));

    expect(ids(store)).toEqual(["p1", "p2"]);
    expect(localStorage.getItem("wishlist")).toBeNull();
  });

  it("of someone already signed in before the update is kept", async () => {
    signIn();
    localStorage.setItem("wishlist", JSON.stringify([laptop]));

    const { store, logout } = await load();

    expect(ids(store)).toEqual(["p1"]);
    store.dispatch(logout());
    expect(ids((await load()).store)).toEqual([]);
    signIn();
    expect(ids((await load()).store)).toEqual(["p1"]);
  });
});

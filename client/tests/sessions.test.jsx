import { act, render, screen, waitFor, fireEvent } from "@testing-library/react";
import { AxiosError } from "axios";
import toast, { Toaster } from "react-hot-toast";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

const user = { _id: "u1", name: "Aysel", email: "a@example.com", role: "user", token: "t1" };
const laptop = { _id: "p1", title: "Laptop", price: 1000 };
const mouse = { _id: "p2", title: "Mouse", price: 50 };

const signIn = (account = user) => {
  localStorage.setItem("userInfo", JSON.stringify(account));
  localStorage.setItem("token", account.token);
};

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

const reply = (status, data = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });

const axiosReply = (status, data = {}) => async (config) => {
  const response = { status, data, config, headers: {} };
  if (status < 400) return response;
  throw new AxiosError("failed", "ERR", config, null, response);
};

const isSignedIn = (store) => store.getState().auth.isAuthenticated;

beforeEach(() => toast.remove());

describe("a session the API no longer accepts", () => {
  it("ends when a page request gets 401", async () => {
    signIn();
    const { store, API } = await load();
    API.defaults.adapter = axiosReply(401);

    await expect(API.get("/orders/myorders")).rejects.toThrow();

    expect(isSignedIn(store)).toBe(false);
    expect(localStorage.getItem("userInfo")).toBeNull();
  });

  it("ends when a cached query gets 401", async () => {
    signIn();
    const { store, userApi } = await load();
    vi.stubGlobal("fetch", vi.fn(async () => reply(401)));

    await store.dispatch(userApi.endpoints.getUsers.initiate());

    expect(isSignedIn(store)).toBe(false);
  });

  it("tells the shopper once, however many requests fail", async () => {
    signIn();
    const { API } = await load();
    API.defaults.adapter = axiosReply(401);
    render(<Toaster />);

    await act(() => Promise.allSettled([API.get("/a"), API.get("/b"), API.get("/c")]));

    expect(await screen.findAllByText("Sessiyanız bitib. Yenidən daxil olun.")).toHaveLength(1);
  });

  it("shows only that message when the page reports the error too", async () => {
    signIn();
    const { API } = await load();
    API.defaults.adapter = axiosReply(401, { message: "page error" });
    render(<Toaster />);

    await act(() => API.get("/a").catch((e) => toast.error(e.response.data.message)));

    expect(await screen.findByText("Sessiyanız bitib. Yenidən daxil olun.")).toBeTruthy();
    expect(screen.queryByText("page error")).toBeNull();
  });

  it("ends here too after signing out in another tab", async () => {
    signIn();
    const { store, API } = await load();
    localStorage.removeItem("userInfo");
    localStorage.removeItem("token");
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

  it("stays open when the 401 answers a token that was replaced meanwhile", async () => {
    signIn();
    const { store, API, setUser } = await load();
    API.defaults.adapter = async (config) => {
      store.dispatch(setUser({ _id: "u1", token: "t2" }));
      return axiosReply(401)(config);
    };

    await expect(API.get("/orders")).rejects.toThrow();

    expect(isSignedIn(store)).toBe(true);
  });

  it("a wrong password at login shows no session message", async () => {
    const { API } = await load();
    API.defaults.adapter = axiosReply(401);
    render(<Toaster />);

    await act(() => API.post("/auth/login", {}).catch(() => {}));

    expect(screen.queryByText(/Sessiyanız bitib/)).toBeNull();
  });
});

describe("requests", () => {
  it("carry the current token in every API", async () => {
    signIn();
    const { store, API, userApi, productApi } = await load();
    const sent = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (request) => {
        sent.push(request.headers.get("authorization"));
        return reply(200, []);
      }),
    );
    API.defaults.adapter = async (config) => {
      sent.push(config.headers.Authorization);
      return axiosReply(200)(config);
    };

    await store.dispatch(userApi.endpoints.getUsers.initiate());
    await store.dispatch(productApi.endpoints.getProducts.initiate());
    await API.get("/x");

    expect(sent).toEqual(["Bearer t1", "Bearer t1", "Bearer t1"]);
  });
});

describe("logout", () => {
  it("forgets everything loaded for the previous user", async () => {
    signIn({ ...user, role: "admin" });
    const { store, userApi, logout } = await load();
    vi.stubGlobal("fetch", vi.fn(async () => reply(200, [{ _id: "u9", email: "secret@example.com" }])));
    await store.dispatch(userApi.endpoints.getUsers.initiate());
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

describe("wishlist", () => {
  const ids = (store) => store.getState().wishlist.items.map((item) => item._id);
  const other = { ...user, _id: "u2", token: "t9" };

  it("is separate for each account", async () => {
    const { store, setCredentials, logout, toggleWishlist } = await load();
    store.dispatch(setCredentials({ user, token: "t1" }));
    store.dispatch(toggleWishlist(laptop));

    store.dispatch(logout());
    expect(ids(store)).toEqual([]);
    store.dispatch(setCredentials({ user: other, token: "t9" }));
    expect(ids(store)).toEqual([]);

    store.dispatch(logout());
    store.dispatch(setCredentials({ user, token: "t1" }));
    expect(ids(store)).toEqual(["p1"]);
    expect(ids((await load()).store)).toEqual(["p1"]);
  });

  it("takes over what was saved as a guest, without duplicates", async () => {
    localStorage.setItem("wishlist_u1", JSON.stringify([laptop]));
    localStorage.setItem("wishlist", JSON.stringify([laptop, mouse]));
    const { store, setCredentials } = await load();
    expect(ids(store)).toEqual(["p1", "p2"]);

    store.dispatch(setCredentials({ user, token: "t1" }));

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

describe("profile page", () => {
  it("keeps the shopper signed in here after a password change", async () => {
    signIn();
    const { store, API } = await load();
    API.defaults.adapter = async (config) =>
      axiosReply(200, config.method === "put" ? { ...user, token: "t2" } : [])(config);
    const { ProfilePage } = await import("@/pages/public/Profile");
    render(
      <Provider store={store}>
        <MemoryRouter
          initialEntries={[{ pathname: "/profile", state: { activeTab: "settings" } }]}
        >
          <Routes>
            <Route path="/profile" element={<ProfilePage />} />
          </Routes>
        </MemoryRouter>
      </Provider>,
    );
    await waitFor(() =>
      expect(document.querySelectorAll("input[type=password]")).toHaveLength(3),
    );
    const [current, next, confirm] = document.querySelectorAll("input[type=password]");
    fireEvent.change(current, { target: { value: "old-password" } });
    fireEvent.change(next, { target: { value: "new-password" } });
    fireEvent.change(confirm, { target: { value: "new-password" } });

    fireEvent.submit(current.closest("form"));

    await waitFor(() =>
      expect(JSON.parse(localStorage.getItem("userInfo")).token).toBe("t2"),
    );
  });
});

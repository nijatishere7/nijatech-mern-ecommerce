import { describe, expect, it, vi } from "vitest";

import type { RootState } from "@/redux/store";
import type { CartItem, Product, User } from "@/types";

const load = async () => {
  vi.resetModules(); // same effect as a page reload
  const { store } = await import("@/redux/store");
  const cart = await import("@/redux/slices/cartSlice");
  const auth = await import("@/redux/slices/authSlice");
  const wishlist = await import("@/redux/slices/wishlistSlice");
  return { store, ...cart, ...auth, ...wishlist };
};

type Sample = Product & Omit<CartItem, "quantity">;
const laptop = { _id: "p1", title: "Laptop", price: 1000, image: "/l.png" } as Sample;
const mouse = { _id: "p2", title: "Mouse", price: 50, image: "/m.png" } as Sample;
const user = { _id: "u1", name: "Aysel", role: "user" } as User;

const quantities = (store: { getState: () => RootState }) =>
  Object.fromEntries(store.getState().cart.items.map((i) => [i._id, i.quantity]));

describe("cart", () => {
  it("adds products and raises the quantity of one already in the cart", async () => {
    const { store, addToCart } = await load();

    store.dispatch(addToCart(laptop));
    store.dispatch(addToCart(mouse));
    store.dispatch(addToCart(laptop));

    expect(quantities(store)).toEqual({ p1: 2, p2: 1 });
  });

  it("never lowers a quantity below 1", async () => {
    const { store, addToCart, increaseQuantity, decreaseQuantity } = await load();
    store.dispatch(addToCart(laptop));

    store.dispatch(increaseQuantity("p1"));
    expect(quantities(store)).toEqual({ p1: 2 });

    store.dispatch(decreaseQuantity("p1"));
    store.dispatch(decreaseQuantity("p1"));
    expect(quantities(store)).toEqual({ p1: 1 });
  });

  it("removes one product and clears the whole cart", async () => {
    const { store, addToCart, removeFromCart, clearCart } = await load();
    store.dispatch(addToCart(laptop));
    store.dispatch(addToCart(mouse));

    store.dispatch(removeFromCart("p1"));
    expect(quantities(store)).toEqual({ p2: 1 });

    store.dispatch(clearCart());
    expect(quantities(store)).toEqual({});
    expect(quantities((await load()).store)).toEqual({});
  });

  it("survives a page reload", async () => {
    const first = await load();
    first.store.dispatch(first.addToCart(laptop));

    expect(quantities((await load()).store)).toEqual({ p1: 1 });
  });

  it("keeps each user's cart separate", async () => {
    localStorage.setItem("cart_u1", JSON.stringify([{ ...laptop, quantity: 3 }]));
    localStorage.setItem("cart_u2", JSON.stringify([{ ...mouse, quantity: 5 }]));
    const { store, setCredentials, loadUserCart } = await load();

    store.dispatch(setCredentials({ user }));
    store.dispatch(loadUserCart());

    expect(quantities(store)).toEqual({ p1: 3 });
  });
});

describe("cart quantities and merging", () => {
  it("adds the chosen quantity", async () => {
    const { store, addToCart } = await load();

    store.dispatch(addToCart({ ...laptop, quantity: 3 }));
    store.dispatch(addToCart({ ...laptop, quantity: 2 }));

    expect(quantities(store)).toEqual({ p1: 5 });
  });

  it("uses the newest price when a product is added again", async () => {
    const { store, addToCart } = await load();

    store.dispatch(addToCart(laptop));
    store.dispatch(addToCart({ ...laptop, price: 900 }));

    expect(store.getState().cart.items).toEqual([
      { ...laptop, price: 900, quantity: 2 },
    ]);
  });

  it("adds the guest cart to the user's cart at login, only once", async () => {
    localStorage.setItem("cart_u1", JSON.stringify([{ ...laptop, quantity: 1 }]));
    localStorage.setItem(
      "cart_guest",
      JSON.stringify([
        { ...laptop, quantity: 2 },
        { ...mouse, quantity: 1 },
      ]),
    );
    const { store, setCredentials, loadUserCart } = await load();

    store.dispatch(setCredentials({ user }));
    store.dispatch(loadUserCart());
    expect(quantities(store)).toEqual({ p1: 3, p2: 1 });

    expect(quantities((await load()).store)).toEqual({ p1: 3, p2: 1 });
    expect(localStorage.getItem("cart_guest")).toBeNull();
  });

  it("logout empties the cart on screen but keeps it for the next login", async () => {
    const { store, addToCart, setCredentials, loadUserCart, logout } = await load();
    store.dispatch(setCredentials({ user }));
    store.dispatch(loadUserCart());
    store.dispatch(addToCart(laptop));

    store.dispatch(logout());
    expect(quantities(store)).toEqual({});

    store.dispatch(setCredentials({ user }));
    store.dispatch(loadUserCart());
    expect(quantities(store)).toEqual({ p1: 1 });
  });
});

// The same rule as server/controllers/order.controller.ts.
describe("cart totals", () => {
  it.each([
    ["an empty cart", [], { subtotal: 0, shipping: 0, total: 0 }],
    ["a small cart", [[100, 2]], { subtotal: 200, shipping: 10, total: 210 }],
    ["exactly 500 AZN", [[500, 1]], { subtotal: 500, shipping: 10, total: 510 }],
    ["above 500 AZN", [[501, 1]], { subtotal: 501, shipping: 0, total: 501 }],
    ["qəpik", [[1.1, 3]], { subtotal: 3.3, shipping: 10, total: 13.3 }],
  ])("%s", async (_name, lines, expected) => {
    const { getCartTotals } = await import("@/utils");
    const items = lines.map(([price, quantity]) => ({ price, quantity }) as CartItem);

    expect(getCartTotals(items)).toEqual(expected);
  });
});

describe("auth", () => {
  it("keeps the user signed in after a reload, until logout", async () => {
    const first = await load();
    first.store.dispatch(first.setCredentials({ user }));

    const second = await load();
    expect(second.store.getState().auth).toEqual({
      user,
      isAuthenticated: true,
    });

    second.store.dispatch(second.logout());
    expect((await load()).store.getState().auth).toEqual({
      user: null,
      isAuthenticated: false,
    });
  });
});

describe("wishlist", () => {
  it("toggles a product and survives a reload", async () => {
    const first = await load();
    first.store.dispatch(first.toggleWishlist(laptop));

    const second = await load();
    expect(second.store.getState().wishlist.items).toEqual([laptop]);

    second.store.dispatch(second.toggleWishlist(laptop));
    expect(second.store.getState().wishlist.items).toEqual([]);
  });
});

import { describe, expect, it, vi } from "vitest";

const load = async () => {
  vi.resetModules(); // same effect as a page reload
  const { store } = await import("@/redux/store");
  const cart = await import("@/redux/slices/cartSlice");
  const auth = await import("@/redux/slices/authSlice");
  const wishlist = await import("@/redux/slices/wishlistSlice");
  return { store, ...cart, ...auth, ...wishlist };
};

const laptop = { _id: "p1", title: "Laptop", price: 1000, image: "/l.png" };
const mouse = { _id: "p2", title: "Mouse", price: 50, image: "/m.png" };
const user = { _id: "u1", name: "Aysel", role: "user" };

const quantities = (store) =>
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

    store.dispatch(setCredentials({ user, token: "t" }));
    store.dispatch(loadUserCart());

    expect(quantities(store)).toEqual({ p1: 3 });
  });
});

describe("auth", () => {
  it("keeps the user signed in after a reload, until logout", async () => {
    const first = await load();
    first.store.dispatch(first.setCredentials({ user, token: "t" }));

    const second = await load();
    expect(second.store.getState().auth).toEqual({
      user,
      token: "t",
      isAuthenticated: true,
    });

    second.store.dispatch(second.logout());
    expect((await load()).store.getState().auth).toEqual({
      user: null,
      token: null,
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

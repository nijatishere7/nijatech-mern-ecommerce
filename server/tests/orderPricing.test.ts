import { describe, expect, it } from "vitest";

import Order from "../models/order.model.ts";
import type { UserDocument } from "../models/user.model.ts";
import type { ProductDocument } from "../models/product.model.ts";
import { api, sessionOf, createProduct, createUser } from "./helpers.ts";

const MISSING_ID = "64b000000000000000000009";

const placeOrder = async (body: object) =>
  api()
    .post("/api/orders")
    .set(sessionOf(await createUser()))
    .send({ shippingAddress: "Baku", phone: "+994500000000", ...body });

// The same fields the checkout page sends for each cart line.
const cartLine = (product: ProductDocument, overrides = {}) => ({
  product: product.id,
  name: product.title,
  image: product.images[0],
  price: product.discountedPrice || product.price,
  qty: 1,
  ...overrides,
});

describe("order total", () => {
  // Each line is [price, discountedPrice, qty].
  it.each([
    ["adds 10 AZN shipping to a small order", [[100, null, 2]], 210],
    ["still charges shipping at exactly 500 AZN", [[500, null, 1]], 510],
    ["ships free above 500 AZN", [[501, null, 1]], 501],
    ["uses the discounted price", [[1000, 900, 1]], 900],
    ["applies free shipping to the discounted subtotal", [[600, 450, 1]], 460],
    ["adds up several products", [[300, null, 1], [150, 120, 2]], 540],
    ["rounds to whole qəpik", [[19.99, null, 3]], 69.97],
  ])("%s", async (_rule, lines, expected) => {
    const orderItems = [];
    for (const [price, discountedPrice, qty] of lines) {
      const product = await createProduct({ price, discountedPrice });
      orderItems.push(cartLine(product, { qty }));
    }

    const res = await placeOrder({ orderItems });

    expect(res.status).toBe(201);
    expect((await Order.findById(res.body._id))!.totalPrice).toBe(expected);
  });
});

describe("data sent by the browser", () => {
  it("takes name, image and price from the catalog instead", async () => {
    const product = await createProduct({ price: 1000, discountedPrice: 900 });

    const res = await placeOrder({
      orderItems: [
        cartLine(product, { name: "Fake", image: "/fake.png", price: 0.01 }),
      ],
    });

    const saved = await Order.findById(res.body._id);
    expect(saved!.orderItems[0]).toMatchObject({
      name: "Test Laptop",
      image: "/images/laptop.png",
      price: 900,
      qty: 1,
    });
  });

  it("refuses an order whose real total is higher than the one confirmed", async () => {
    const product = await createProduct({ price: 1000 });

    const res = await placeOrder({
      orderItems: [cartLine(product, { price: 0.01 })],
      totalPrice: 0.01,
    });

    expect(res.status).toBe(409);
    expect(await Order.countDocuments()).toBe(0);
  });

  // A wishlist item arrives at full price and without an image.
  it("charges the real total when it is lower than the one confirmed", async () => {
    const product = await createProduct({ price: 1000, discountedPrice: 900 });

    const res = await placeOrder({
      orderItems: [cartLine(product, { price: 1000, image: undefined })],
      totalPrice: 1000,
    });

    expect(res.status).toBe(201);
    expect(res.body.totalPrice).toBe(900);
  });

  it("accepts a total with a browser rounding error", async () => {
    const product = await createProduct({ price: 0.1 });
    const other = await createProduct({ price: 0.7 });

    const res = await placeOrder({
      orderItems: [cartLine(other), cartLine(product)],
      totalPrice: 10.799999999999999,
    });

    expect(res.status).toBe(201);
    expect(res.body.totalPrice).toBe(10.8);
  });
});

describe("recipient", () => {
  it("is saved with the order", async () => {
    const orderItems = [cartLine(await createProduct())];

    const res = await placeOrder({ orderItems, recipientName: " Murad Aliyev " });

    expect((await Order.findById(res.body._id))!.recipientName).toBe("Murad Aliyev");
  });

  it("can't be blank, but pages opened before the update may leave it out", async () => {
    const orderItems = [cartLine(await createProduct())];

    expect((await placeOrder({ orderItems, recipientName: " " })).status).toBe(400);
    expect((await placeOrder({ orderItems })).status).toBe(201);
  });
});

describe("the same order sent twice", () => {
  const checkoutKey = "3f0c2f0e-6f0b-4c55-9d5e-0b9a4d1f7a11";

  const send = (user: UserDocument, orderItems: object[], key?: unknown) =>
    api()
      .post("/api/orders")
      .set(sessionOf(user))
      .send({
        orderItems,
        shippingAddress: "Baku",
        phone: "+994500000000",
        checkoutKey: key,
      });

  it("is stored once when retried", async () => {
    const user = await createUser();
    const orderItems = [cartLine(await createProduct())];

    const first = await send(user, orderItems, checkoutKey);
    const second = await send(user, orderItems, checkoutKey);

    expect([first.status, second.status]).toEqual([201, 200]);
    expect(second.body._id).toBe(first.body._id);
    expect(await Order.countDocuments()).toBe(1);
  });

  it("is stored once when both arrive together", async () => {
    const user = await createUser();
    const orderItems = [cartLine(await createProduct())];

    const results = await Promise.all(
      [1, 2, 3].map(() => send(user, orderItems, checkoutKey)),
    );

    expect(new Set(results.map((res) => res.body._id)).size).toBe(1);
    expect(await Order.countDocuments()).toBe(1);
  });

  it("never returns another customer's order", async () => {
    const orderItems = [cartLine(await createProduct())];

    const first = await send(await createUser(), orderItems, checkoutKey);
    const second = await send(await createUser(), orderItems, checkoutKey);

    expect(second.status).toBe(201);
    expect(second.body._id).not.toBe(first.body._id);
  });

  it("without a key, two orders stay two orders", async () => {
    const user = await createUser();
    const orderItems = [cartLine(await createProduct())];

    await send(user, orderItems);
    await send(user, orderItems);

    expect(await Order.countDocuments()).toBe(2);
  });

  it("refuses a malformed key", async () => {
    const orderItems = [cartLine(await createProduct())];

    const res = await send(await createUser(), orderItems, { $ne: null });

    expect(res.status).toBe(400);
  });
});

describe("invalid carts", () => {
  it.each([[0], [-3], [1.5], ["2"], [null], [undefined]])(
    "rejects quantity %j",
    async (qty) => {
      const product = await createProduct();

      const res = await placeOrder({ orderItems: [cartLine(product, { qty })] });

      expect(res.status).toBe(400);
      expect(await Order.countDocuments()).toBe(0);
    },
  );

  it.each([[undefined], [null], ["x"], [{}], [[]]])(
    "rejects a missing or malformed item list: %j",
    async (orderItems) => {
      const res = await placeOrder({ orderItems });

      expect(res.status).toBe(400);
      expect(await Order.countDocuments()).toBe(0);
    },
  );

  it.each([
    ["deleted", { product: MISSING_ID }],
    ["malformed", { product: "not-an-id" }],
    ["query operator", { product: { $ne: null } }],
    ["empty", null],
  ])("rejects the whole order when one product is %s", async (_kind, badItem) => {
    const product = await createProduct();

    const res = await placeOrder({
      orderItems: [cartLine(product), badItem && cartLine(product, badItem)],
    });

    expect(res.status).toBe(400);
    expect(await Order.countDocuments()).toBe(0);
  });

  it("says which product was deleted", async () => {
    const product = await createProduct();

    const res = await placeOrder({
      orderItems: [cartLine(product), cartLine(product, { product: MISSING_ID })],
    });

    expect(res.body.product).toBe(MISSING_ID);
  });
});

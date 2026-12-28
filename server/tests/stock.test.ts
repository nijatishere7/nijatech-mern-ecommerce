import { describe, expect, it, vi } from "vitest";

import Order from "../models/order.model.ts";
import Product, { type ProductDocument } from "../models/product.model.ts";
import type { UserDocument } from "../models/user.model.ts";
import {
  api,
  sessionOf,
  createAdmin,
  createProduct,
  createUser,
  productData,
} from "./helpers.ts";

const line = (product: ProductDocument, qty = 1) => ({ product: product.id, qty });

const placeOrder = (user: UserDocument, orderItems: object[], extra?: object) =>
  api()
    .post("/api/orders")
    .set(sessionOf(user))
    .send({ orderItems, shippingAddress: "Baku", phone: "+994500000000", ...extra });

const stockOf = async (product: ProductDocument) => (await Product.findById(product._id))!.stock;

const cancel = (user: UserDocument, orderId: string) => api().delete(`/api/orders/${orderId}`).set(sessionOf(user));

describe("placing an order", () => {
  it("takes the ordered quantity from stock", async () => {
    const laptop = await createProduct({ stock: 5 });
    const mouse = await createProduct({ stock: 3 });

    const res = await placeOrder(await createUser(), [line(laptop, 2), line(mouse, 3)]);

    expect(res.status).toBe(201);
    expect([await stockOf(laptop), await stockOf(mouse)]).toEqual([3, 0]);
  });

  it("does not limit a product without a stock number", async () => {
    const product = await createProduct();
    await Product.collection.updateOne({ _id: product._id }, { $unset: { stock: "" } });

    const res = await placeOrder(await createUser(), [line(product, 10)]);

    expect(res.status).toBe(201);
    expect(await stockOf(product)).toBeNull();
  });

  it("refuses more than is left, says how many, and takes nothing", async () => {
    const laptop = await createProduct({ stock: 5 });
    const mouse = await createProduct({ title: "Mouse", stock: 2 });

    const res = await placeOrder(await createUser(), [line(laptop, 1), line(mouse, 3)]);

    expect(res.status).toBe(409);
    expect(res.body.message).toMatch(/Mouse.* 2 ədəd/);
    expect(res.body.product).toBe(mouse.id);
    expect(await Order.countDocuments()).toBe(0);
    expect([await stockOf(laptop), await stockOf(mouse)]).toEqual([5, 2]);
  });

  it("says when a product is sold out", async () => {
    const mouse = await createProduct({ title: "Mouse", stock: 0 });

    const res = await placeOrder(await createUser(), [line(mouse)]);

    expect(res.status).toBe(409);
    expect(res.body.message).toMatch(/Mouse.*stokda yoxdur/);
    expect(res.body.product).toBe(mouse.id);
  });

  it("counts a product listed twice", async () => {
    const product = await createProduct({ stock: 3 });

    const res = await placeOrder(await createUser(), [line(product, 2), line(product, 2)]);

    expect(res.status).toBe(409);
    expect(await stockOf(product)).toBe(3);
  });

  it("never sells the last ones twice", async () => {
    const product = await createProduct({ stock: 3 });
    const users = await Promise.all(Array.from({ length: 8 }, () => createUser()));

    const results = await Promise.all(users.map((user) => placeOrder(user, [line(product)])));

    expect(results.filter((res) => res.status === 201)).toHaveLength(3);
    expect(results.filter((res) => res.status === 409)).toHaveLength(5);
    expect(await stockOf(product)).toBe(0);
    expect(await Order.countDocuments()).toBe(3);
  });

  it("takes stock once when the same order arrives several times", async () => {
    const product = await createProduct({ stock: 1 });
    const user = await createUser();
    const extra = { checkoutKey: "3f0c2f0e-6f0b-4c55-9d5e-0b9a4d1f7a11" };
    const send = () => placeOrder(user, [line(product)], extra);

    const results = [...(await Promise.all([send(), send(), send()])), await send()];

    expect(new Set(results.map((res) => res.body._id)).size).toBe(1);
    expect(results[0].body._id).toBeTruthy();
    expect(await stockOf(product)).toBe(0);
  });

  it("gives stock back when the order can't be saved", async () => {
    const product = await createProduct({ stock: 5 });
    vi.spyOn(console, "error").mockImplementation(() => {});
    const save = vi.spyOn(Order.prototype, "save").mockRejectedValue(new Error("disk full"));

    const res = await placeOrder(await createUser(), [line(product, 2)]);
    vi.restoreAllMocks();

    expect(save).toHaveBeenCalled();
    expect(res.status).toBe(500);
    expect(await stockOf(product)).toBe(5);
  });

  it("allows 10 of one product, not 11", async () => {
    const product = await createProduct({ stock: 50 });
    const user = await createUser();

    const tooMany = await placeOrder(user, [line(product, 11)]);
    expect(tooMany.status).toBe(400);
    expect(tooMany.body.message).toMatch(/10 ədəd/);
    expect((await placeOrder(user, [line(product, 10)])).status).toBe(201);
    expect(await stockOf(product)).toBe(40);
  });
});

describe("cancelling an order", () => {
  it("puts the products back, only once", async () => {
    const product = await createProduct({ stock: 5 });
    const user = await createUser();
    const { body: order } = await placeOrder(user, [line(product, 2)]);

    await Promise.all([cancel(user, order._id), cancel(user, order._id)]);
    await cancel(user, order._id);

    expect(await stockOf(product)).toBe(5);
  });

  it("puts them back when an admin sets the status", async () => {
    const product = await createProduct({ stock: 5 });
    const { body: order } = await placeOrder(await createUser(), [line(product, 2)]);
    const setStatus = async (status: string) =>
      api()
        .put(`/api/orders/${order._id}`)
        .set(sessionOf(await createAdmin()))
        .send({ status });

    await setStatus("shipped");
    expect(await stockOf(product)).toBe(3);

    await setStatus("cancelled");
    expect(await stockOf(product)).toBe(5);
  });

  it("adds nothing for an order placed before the product had a stock number", async () => {
    const product = await createProduct();
    const user = await createUser();
    const { body: order } = await placeOrder(user, [line(product, 2)]);
    await Product.updateOne({ _id: product._id }, { stock: 7 });

    expect((await cancel(user, order._id)).status).toBe(200);
    expect(await stockOf(product)).toBe(7);
  });

  it("works after the stock number or the product was removed", async () => {
    const unlimited = await createProduct({ stock: 5 });
    const deleted = await createProduct({ stock: 5 });
    const user = await createUser();
    const { body: order } = await placeOrder(user, [line(unlimited), line(deleted)]);
    await Product.updateOne({ _id: unlimited._id }, { stock: null });
    await Product.deleteOne({ _id: deleted._id });

    expect((await cancel(user, order._id)).status).toBe(200);
    expect(await stockOf(unlimited)).toBeNull();
  });
});

describe("setting stock as an admin", () => {
  it("saves, changes and clears the number", async () => {
    const auth = sessionOf(await createAdmin());
    const { body } = await api().post("/api/products").set(auth).send(productData({ stock: "4" }));
    expect(body.stock).toBe(4);

    const update = async (stock: unknown) =>
      (await api().put(`/api/products/${body._id}`).set(auth).send({ stock })).body.stock;
    expect(await update("0")).toBe(0);
    expect(await update("")).toBeNull();
  });

  it.each([[-1], [1.5], ["many"]])("refuses %j", async (stock) => {
    const auth = sessionOf(await createAdmin());
    const product = await createProduct({ stock: 5 });

    const res = await api().put(`/api/products/${product.id}`).set(auth).send({ stock });

    expect(res.status).toBe(400);
    expect(await stockOf(product)).toBe(5);
  });
});

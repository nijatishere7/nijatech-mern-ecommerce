import nodemailer from "nodemailer";
import type { Response } from "supertest";
import { beforeEach, describe, expect, it, vi } from "vitest";

import Order, { type OrderDocument } from "../models/order.model.ts";
import Product from "../models/product.model.ts";
import User from "../models/user.model.ts";
import {
  api,
  sessionOf,
  createAdmin,
  createOrder,
  createProduct,
  createUser,
  PASSWORD,
  productData,
} from "./helpers.ts";

const sendMail = vi.mocked(nodemailer.createTransport().sendMail);
beforeEach(() => sendMail.mockClear());

const expectRejected = (res: Response) => {
  expect(res.status).toBe(400);
  expect(res.body).toEqual({ message: expect.any(String) });
};

describe("database operators in place of text", () => {
  it("cannot log in", async () => {
    await createUser();

    expectRejected(
      await api()
        .post("/api/auth/login")
        .send({ email: { $ne: null }, password: PASSWORD }),
    );
  });

  it("cannot trigger a reset email", async () => {
    await createUser();

    expectRejected(
      await api().post("/api/auth/forgot-password").send({ email: { $ne: null } }),
    );
    expect(sendMail).not.toHaveBeenCalled();
  });
});

describe("sign-up", () => {
  const valid = { name: "Aysel", email: "aysel@example.com", password: "secret" };

  it.each([
    ["no body", undefined],
    ["a missing name", { ...valid, name: undefined }],
    ["a blank name", { ...valid, name: "   " }],
    ["an invalid email", { ...valid, email: "not-an-email" }],
    ["a 5-character password", { ...valid, password: "12345" }],
    ["a password that is not text", { ...valid, password: 123456 }],
  ])("rejects %s", async (_case, body) => {
    expectRejected(await api().post("/api/auth/register").send(body));
    expect(await User.countDocuments()).toBe(0);
  });

  it("accepts a 6-character password", async () => {
    expect((await api().post("/api/auth/register").send(valid)).status).toBe(201);
  });
});

describe("password changes", () => {
  it.each([["12345"], [""]])("refuses the new password %j", async (password) => {
    const user = await createUser();

    expectRejected(
      await api()
        .put("/api/auth/profile")
        .set(sessionOf(user))
        .send({ currentPassword: PASSWORD, password }),
    );
  });

  it("refuses a short password when resetting", async () => {
    await createUser({ email: "a@example.com" });
    await api().post("/api/auth/forgot-password").send({ email: "a@example.com" });
    const [, token] = String(sendMail.mock.calls[0][0].html).match(
      /reset-password\/(\w+)/,
    )!;

    expectRejected(
      await api().post(`/api/auth/reset-password/${token}`).send({ password: "12345" }),
    );
  });
});

describe("profile", () => {
  const update = async (body: object) => {
    const user = await createUser({ phone: "+994501112233", address: "Ganja" });
    const res = await api().put("/api/auth/profile").set(sessionOf(user)).send(body);
    return { res, saved: await User.findById(user._id) };
  };

  it("lets a customer clear phone and address", async () => {
    const { res, saved } = await update({ phone: "", address: "" });

    expect(res.status).toBe(200);
    expect(saved).toMatchObject({ phone: "", address: "", name: "Test User" });
  });

  it("keeps fields that were not sent", async () => {
    const { saved } = await update({ name: "New Name" });

    expect(saved).toMatchObject({ name: "New Name", phone: "+994501112233", address: "Ganja" });
  });

  it("refuses a blank name", async () => {
    const { res, saved } = await update({ name: " " });

    expectRejected(res);
    expect(saved!.name).toBe("Test User");
  });
});

describe("password reset request", () => {
  it("answers the same for known and unknown emails", async () => {
    const user = await createUser();
    const request = (email: string) => api().post("/api/auth/forgot-password").send({ email });

    const known = await request(user.email);
    const unknown = await request("nobody@example.com");

    expect(unknown.status).toBe(200);
    expect(unknown.body).toEqual(known.body);
    expect(sendMail).toHaveBeenCalledOnce();
  });
});

describe("products", () => {
  const invalid: [string, object][] = [
    ["a negative price", { price: -5 }],
    ["a zero price", { price: 0 }],
    ["a price that is not a number", { price: "cheap" }],
    ["a negative discounted price", { discountedPrice: -1 }],
    ["a rating above 5", { rating: 99 }],
    ["a negative rating", { rating: -1 }],
    ["a negative weight", { weight: -1 }],
    ["an empty title", { title: "" }],
  ];

  it.each(invalid)("cannot be created with %s", async (_case, change) => {
    expectRejected(
      await api()
        .post("/api/products")
        .set(sessionOf(await createAdmin()))
        .send(productData(change)),
    );
    expect(await Product.countDocuments()).toBe(0);
  });

  it.each(invalid)("cannot be changed to %s", async (_case, change) => {
    const product = await createProduct();

    expectRejected(
      await api()
        .put(`/api/products/${product.id}`)
        .set(sessionOf(await createAdmin()))
        .send(change),
    );
    expect(await Product.findById(product._id)).toMatchObject({
      title: "Test Laptop",
      price: 1000,
      rating: 4.5,
    });
  });

  it("accepts what the admin form sends", async () => {
    const auth = sessionOf(await createAdmin());
    const form = {
      ...productData({ rating: "4.5" }),
      discountedPrice: "",
      ram: "",
      processor: "",
      screen: "",
      memory: "",
      vram: "",
      weight: "",
    };

    const created = await api().post("/api/products").set(auth).send(form);
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({ rating: 4.5, discountedPrice: null, weight: null });

    // The edit form sends the whole product back.
    const { _id, ...product } = created.body;
    const updated = await api()
      .put(`/api/products/${_id}`)
      .set(auth)
      .send({ id: _id, _id, ...product, discountedPrice: "900", weight: "1.5" });
    expect(updated.status).toBe(200);
    expect(updated.body).toMatchObject({ discountedPrice: 900, weight: 1.5 });
  });

  it("ignores fields and operators that are not product details", async () => {
    const auth = sessionOf(await createAdmin());
    const _id = "64b000000000000000000009";

    const created = await api()
      .post("/api/products")
      .set(auth)
      .send({ ...productData(), _id });
    expect(created.body._id).not.toBe(_id);

    await api()
      .put(`/api/products/${created.body._id}`)
      .set(auth)
      .send({ $inc: { price: -5000 } });
    expect((await Product.findById(created.body._id))!.price).toBe(1000);
  });
});

describe("orders", () => {
  it.each([
    ["no address", { shippingAddress: undefined }],
    ["a blank address", { shippingAddress: "  " }],
    ["no phone", { phone: undefined }],
    ["a total that is not a number", { totalPrice: "abc" }],
  ])("cannot be placed with %s", async (_case, change) => {
    const product = await createProduct();

    expectRejected(
      await api()
        .post("/api/orders")
        .set(sessionOf(await createUser()))
        .send({
          orderItems: [{ product: product.id, qty: 1 }],
          shippingAddress: "Baku",
          phone: "+994500000000",
          ...change,
        }),
    );
    expect(await Order.countDocuments()).toBe(0);
  });

  it("can include a product that has no image", async () => {
    const product = await createProduct({ images: [] });

    const res = await api()
      .post("/api/orders")
      .set(sessionOf(await createUser()))
      .send({
        orderItems: [{ product: product.id, qty: 1 }],
        shippingAddress: "Baku",
        phone: "+994500000000",
      });

    expect(res.status).toBe(201);
  });

  const setStatus = async (order: OrderDocument, body: object) =>
    api()
      .put(`/api/orders/${order.id}`)
      .set(sessionOf(await createAdmin()))
      .send(body);

  it.each([[{ status: "banana" }], [{ status: { $ne: 1 } }], [{}]])(
    "cannot get the status %j",
    async (body) => {
      const order = await createOrder(await createUser());

      expectRejected(await setStatus(order, body));
      expect((await Order.findById(order._id))!.status).toBe("processing");
    },
  );

  it("can still change status when old data breaks today's rules", async () => {
    const order = await createOrder(await createUser());
    await Order.collection.updateOne(
      { _id: order._id },
      { $set: { status: "banana" }, $unset: { phone: "" } },
    );

    expect((await setStatus(order, { status: "shipped" })).status).toBe(200);
    expect((await Order.findById(order._id))!.status).toBe("shipped");
  });
});

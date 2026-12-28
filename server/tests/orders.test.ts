import { describe, expect, it } from "vitest";

import Order, { type OrderDocument } from "../models/order.model.ts";
import { api, sessionOf, createAdmin, createOrder, createProduct, createUser } from "./helpers.ts";

describe("placing an order", () => {
  it("saves it for the signed-in user as processing", async () => {
    const user = await createUser();
    const product = await createProduct();

    const res = await api()
      .post("/api/orders")
      .set(sessionOf(user))
      .send({
        orderItems: [
          {
            product: product.id,
            name: product.title,
            image: product.images[0],
            price: 1000,
            qty: 2,
          },
        ],
        totalPrice: 2000,
        shippingAddress: "Baku, 28 May",
        phone: "+994500000000",
      });

    expect(res.status).toBe(201);
    const saved = await Order.findById(res.body._id);
    expect(saved).toMatchObject({
      status: "processing",
      totalPrice: 2000,
      address: "Baku, 28 May",
      isPaid: false,
      isDelivered: false,
    });
    expect(saved!.user.toString()).toBe(user.id);
    expect(saved!.orderItems[0].qty).toBe(2);
  });

  it("rejects an empty cart", async () => {
    const user = await createUser();

    const res = await api().post("/api/orders").set(sessionOf(user)).send({ orderItems: [] });

    expect(res.status).toBe(400);
    expect(await Order.countDocuments()).toBe(0);
  });
});

describe("order lists", () => {
  it("returns only the caller's orders, newest first", async () => {
    const user = await createUser();
    const older = await createOrder(user, { createdAt: new Date("2026-01-01") });
    const newer = await createOrder(user, { createdAt: new Date("2026-02-01") });
    await createOrder(await createUser());

    const res = await api().get("/api/orders/myorders").set(sessionOf(user));

    expect(res.body.map((o: OrderDocument) => o._id)).toEqual([newer.id, older.id]);
  });

  it("gives admins every order with customer details but no password", async () => {
    const user = await createUser();
    await createOrder(user);
    await createOrder(await createUser());

    const res = await api().get("/api/orders/search").set(sessionOf(await createAdmin()));

    expect(res.body.orders).toHaveLength(2);
    const order = res.body.orders.find((o: { user: { _id: string } }) => o.user._id === user.id);
    expect(order.user.email).toBe(user.email);
    expect(order.user).not.toHaveProperty("password");
  });
});

describe("cancelling and status", () => {
  it("lets the owner cancel an order that is not delivered", async () => {
    const user = await createUser();
    const order = await createOrder(user);

    const res = await api().delete(`/api/orders/${order.id}`).set(sessionOf(user));

    expect(res.status).toBe(200);
    const { body } = await api().get("/api/orders/myorders").set(sessionOf(user));
    expect(body).toHaveLength(1);
    expect(body[0]).toMatchObject({ _id: order.id, status: "cancelled" });
  });

  it("lets an admin cancel a customer's order", async () => {
    const order = await createOrder(await createUser());

    const res = await api()
      .delete(`/api/orders/${order.id}`)
      .set(sessionOf(await createAdmin()));

    expect(res.status).toBe(200);
    expect((await Order.findById(order._id))!.status).toBe("cancelled");
  });

  it("hides another customer's order and leaves it unchanged", async () => {
    const order = await createOrder(await createUser());

    const res = await api()
      .delete(`/api/orders/${order.id}`)
      .set(sessionOf(await createUser()));

    expect(res.status).toBe(404);
    expect((await Order.findById(order._id))?.status).toBe("processing");
  });

  it("can cancel an old order that no longer passes validation", async () => {
    const user = await createUser();
    const order = await createOrder(user);
    await Order.collection.updateOne({ _id: order._id }, { $unset: { phone: "" } });

    const res = await api().delete(`/api/orders/${order.id}`).set(sessionOf(user));

    expect(res.status).toBe(200);
    expect((await Order.findById(order._id))!.status).toBe("cancelled");
  });

  it("refuses to cancel a delivered order", async () => {
    const user = await createUser();
    const order = await createOrder(user, { status: "delivered", isDelivered: true });

    const res = await api().delete(`/api/orders/${order.id}`).set(sessionOf(user));

    expect(res.status).toBe(400);
    expect((await Order.findById(order._id))!.status).toBe("delivered");
  });

  it("marks an order as delivered when an admin sets that status", async () => {
    const order = await createOrder(await createUser());

    const res = await api()
      .put(`/api/orders/${order.id}`)
      .set(sessionOf(await createAdmin()))
      .send({ status: "delivered" });

    expect(res.status).toBe(200);
    const saved = await Order.findById(order._id);
    expect(saved).toMatchObject({ status: "delivered", isDelivered: true });
    expect(saved!.deliveredAt).toBeInstanceOf(Date);
  });
});
